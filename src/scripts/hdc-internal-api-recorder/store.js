import { DB_NAME, STORE, KEEP_DAYS, MAX_RECORDS } from "./config.js";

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

export const add = (rec) => tx("readwrite", (s) => s.add(rec));
export const count = () => tx("readonly", (s) => s.count());
export const all = () => tx("readonly", (s) => s.getAll());
export const clear = () => tx("readwrite", (s) => s.clear());

// Xoá bản ghi quá KEEP_DAYS ngày, và bản cũ nhất khi vượt MAX_RECORDS.
export async function prune() {
  const cutoff = new Date(Date.now() - KEEP_DAYS * 86400000).toISOString();
  await tx("readwrite", (s) => {
    s.index("ts").openCursor(IDBKeyRange.upperBound(cutoff)).onsuccess = (e) => {
      const c = e.target.result;
      if (c) { c.delete(); c.continue(); }
    };
  });
  const n = await count();
  if (n <= MAX_RECORDS) return;
  let extra = n - MAX_RECORDS;
  await tx("readwrite", (s) => {
    s.openCursor().onsuccess = (e) => {
      const c = e.target.result;
      if (c && extra-- > 0) { c.delete(); c.continue(); }
    };
  });
}
