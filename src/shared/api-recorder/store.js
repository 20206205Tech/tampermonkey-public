import { DB_NAME, STORE, KEEP_DAYS, MAX_RECORDS, MAX_BYTES } from "./config.js";

// IndexedDB của chính trang (origin internal.hdc-flowtech.com): giữ qua nhiều ngày, không giới hạn nhỏ như localStorage.
let dbPromise = null;
function db() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const s = req.result.createObjectStore(STORE, { keyPath: "id", autoIncrement: true });
        s.createIndex("ts", "ts");
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

function tx(mode, fn) {
  return db().then((d) => new Promise((resolve, reject) => {
    const t = d.transaction(STORE, mode);
    const out = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(out && "result" in out ? out.result : undefined);
    t.onerror = () => reject(t.error);
  }));
}

// Mỗi bản ghi lưu kèm size (byte ước tính) để giới hạn tổng dung lượng.
export const sizeOf = (rec) => JSON.stringify(rec).length * 2;
export const add = (rec) => { rec.size = sizeOf(rec); return tx("readwrite", (s) => s.add(rec)); };
export const count = () => tx("readonly", (s) => s.count());
export const all = () => tx("readonly", (s) => s.getAll());
export const clear = () => tx("readwrite", (s) => s.clear());

// Tổng dung lượng đã ghi (byte).
export function totalBytes() {
  let sum = 0;
  return tx("readonly", (s) => {
    s.openCursor().onsuccess = (e) => {
      const c = e.target.result;
      if (c) { sum += c.value.size || sizeOf(c.value); c.continue(); }
    };
  }).then(() => sum);
}

// Xoá bản ghi quá KEEP_DAYS ngày, bản cũ nhất khi vượt MAX_RECORDS hoặc tổng dung lượng vượt MAX_BYTES.
export async function prune() {
  const cutoff = new Date(Date.now() - KEEP_DAYS * 86400000).toISOString();
  await tx("readwrite", (s) => {
    s.index("ts").openCursor(IDBKeyRange.upperBound(cutoff)).onsuccess = (e) => {
      const c = e.target.result;
      if (c) { c.delete(); c.continue(); }
    };
  });
  const n = await count();
  let extra = Math.max(0, n - MAX_RECORDS);
  let over = (await totalBytes()) - MAX_BYTES;
  if (extra <= 0 && over <= 0) return;
  await tx("readwrite", (s) => {
    s.openCursor().onsuccess = (e) => {
      const c = e.target.result;
      if (c && (extra > 0 || over > 0)) {
        extra--; over -= c.value.size || sizeOf(c.value);
        c.delete(); c.continue();
      }
    };
  });
}
