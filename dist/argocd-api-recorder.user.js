// ==UserScript==
// @name         ArgoCD API Recorder
// @namespace    VuVanNghia
// @version      0.0.2
// @description  Ghi lại request API (GET / POST…) của ArgoCD dev / deploy nhiều ngày, export JSON để phân tích
// @author       VuVanNghia
// @homepageURL  https://github.com/20206205Tech/tampermonkey-public
// @updateURL    https://github.com/20206205Tech/tampermonkey-public/raw/build/dist/argocd-api-recorder.user.js
// @downloadURL  https://github.com/20206205Tech/tampermonkey-public/raw/build/dist/argocd-api-recorder.user.js
// @match        https://dev2.argocd.hdc-flowtech.com/*
// @match        https://dev.argocd.hdc-flowtech.com/*
// @match        https://deploy.musashino-rag.io.vn/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=argo-cd.readthedocs.io
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function () {
  'use strict';

  // Hằng số dùng chung của các script API Recorder (mỗi trang web một script, 09/12).
  // DB_NAME giữ nguyên: IndexedDB tách theo trang web sẵn, dữ liệu đã ghi trước khi tách script vẫn còn.
  const DB_NAME = "tm-hdc-api-recorder";
  const STORE = "requests";
  const PAUSE_KEY = "tm-hdc-api-recorder-paused"; // localStorage: "1" = tạm dừng ghi

  const KEEP_DAYS = 90; // tự xoá bản ghi cũ hơn
  const MAX_RECORDS = 200000; // quá thì xoá bớt bản ghi cũ nhất
  const MAX_BYTES = 200 * 1024 * 1024; // tổng dung lượng tối đa mỗi trang web (≈ 200 MB), quá thì xoá bản cũ nhất
  const MAX_REQ_BODY = 20000; // ký tự, cắt bớt body request
  const MAX_RES_BODY = 50000; // ký tự, cắt bớt body response

  // Tên trường / header bị che khi lưu (mật khẩu, token, cookie…). So theo TÊN khoá, không đọc nội dung.
  const SECRET_KEY_RE = /pass(word)?|pwd|token|secret|authorization|cookie|api[-_]?key|otp|session/i;
  // Header request được lưu (còn lại bỏ, tránh lưu cookie / auth)
  const KEEP_REQ_HEADERS = ["content-type", "accept", "x-requested-with"];

  const BUTTON_ID = "tm-hdc-api-recorder-btn";
  const PANEL_ID = "tm-hdc-api-recorder-panel";
  const COLORS$1 = { normal: "#8F7EE7", hover: "#B8ACF6", done: "#4BCE97", text: "#1D2125" };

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
  const sizeOf = (rec) => JSON.stringify(rec).length * 2;
  const add = (rec) => { rec.size = sizeOf(rec); return tx("readwrite", (s) => s.add(rec)); };
  const count = () => tx("readonly", (s) => s.count());
  const all = () => tx("readonly", (s) => s.getAll());
  const clear = () => tx("readwrite", (s) => s.clear());

  // Tổng dung lượng đã ghi (byte).
  function totalBytes() {
    let sum = 0;
    return tx("readonly", (s) => {
      s.openCursor().onsuccess = (e) => {
        const c = e.target.result;
        if (c) { sum += c.value.size || sizeOf(c.value); c.continue(); }
      };
    }).then(() => sum);
  }

  // Xoá bản ghi quá KEEP_DAYS ngày, bản cũ nhất khi vượt MAX_RECORDS hoặc tổng dung lượng vượt MAX_BYTES.
  async function prune() {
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

  const MASK = "***";

  // Che giá trị của khoá bí mật trong object / mảng JSON (đệ quy).
  function redactJson(value) {
    if (Array.isArray(value)) return value.map(redactJson);
    if (value && typeof value === "object") {
      const out = {};
      for (const [k, v] of Object.entries(value)) out[k] = SECRET_KEY_RE.test(k) ? MASK : redactJson(v);
      return out;
    }
    return value;
  }

  // Body dạng chữ: JSON → che theo khoá; form urlencoded → che theo tên trường; khác → giữ, cắt độ dài.
  function redactText(text, max) {
    if (text == null) return null;
    let s = String(text);
    try {
      s = JSON.stringify(redactJson(JSON.parse(s)));
    } catch {
      if (/^[^=&\s]+=[^&]*(&[^=&\s]+=[^&]*)*$/.test(s)) {
        const p = new URLSearchParams(s);
        for (const k of [...p.keys()]) if (SECRET_KEY_RE.test(k)) p.set(k, MASK);
        s = p.toString();
      }
    }
    return s.length > max ? `${s.slice(0, max)}…[cắt, dài ${s.length}]` : s;
  }

  // URL: che tham số query bí mật (vd ?token=…).
  function redactUrl(url) {
    try {
      const u = new URL(url, location.href);
      for (const k of [...u.searchParams.keys()]) if (SECRET_KEY_RE.test(k)) u.searchParams.set(k, MASK);
      return u.toString();
    } catch {
      return String(url);
    }
  }

  // Chỉ giữ vài header vô hại.
  function pickHeaders(headers) {
    const out = {};
    const add = (k, v) => { if (KEEP_REQ_HEADERS.includes(String(k).toLowerCase())) out[String(k).toLowerCase()] = String(v); };
    if (!headers) return out;
    if (typeof headers.forEach === "function" && !Array.isArray(headers)) headers.forEach((v, k) => add(k, v));
    else if (Array.isArray(headers)) headers.forEach(([k, v]) => add(k, v));
    else Object.entries(headers).forEach(([k, v]) => add(k, v));
    return out;
  }

  // Body request bất kỳ (string, URLSearchParams, FormData, Blob…) → chữ đã che.
  function bodyToText(body, max) {
    if (body == null) return null;
    if (typeof body === "string") return redactText(body, max);
    if (body instanceof URLSearchParams) return redactText(body.toString(), max);
    if (typeof FormData !== "undefined" && body instanceof FormData) {
      const obj = {};
      for (const [k, v] of body.entries()) obj[k] = typeof v === "string" ? v : `[file ${v.name || ""} ${v.size || 0}B]`;
      return redactText(JSON.stringify(obj), max);
    }
    if (typeof Blob !== "undefined" && body instanceof Blob) return `[blob ${body.type} ${body.size}B]`;
    if (body instanceof ArrayBuffer || ArrayBuffer.isView(body)) return `[binary ${body.byteLength}B]`;
    return `[${Object.prototype.toString.call(body)}]`;
  }

  const listeners = new Set();
  const onRecord = (fn) => listeners.add(fn);

  function paused() {
    try { return localStorage.getItem(PAUSE_KEY) === "1"; } catch { return false; }
  }
  function setPaused(v) {
    try { v ? localStorage.setItem(PAUSE_KEY, "1") : localStorage.removeItem(PAUSE_KEY); } catch { /* bỏ qua */ }
  }

  // Đọc body response: chỉ dạng chữ (json / text / xml / html / csv); file nhị phân chỉ ghi kiểu + kích thước.
  function isTextual(contentType) {
    return !contentType || /json|text|xml|html|csv|javascript|urlencoded/i.test(contentType);
  }

  // Response dạng luồng không kết thúc (SSE / watch của ArgoCD `/api/v1/stream/...`): KHÔNG đọc body (clone sẽ giữ dữ liệu
  // mãi trong bộ nhớ, text() không bao giờ xong) → chỉ ghi dòng "đã mở luồng". Xét theo content-type + đường dẫn /stream/.
  function isStream(contentType, url) {
    return /event-stream|ndjson|x-ndjson|grpc/i.test(contentType || "") || /\/stream(\/|\?|$)/.test(String(url));
  }

  // Lưu 1 request đã xong. Lỗi lưu không được làm hỏng trang → nuốt lỗi.
  function save({ kind, method, url, reqHeaders, reqBody, status, statusText, resType, resBody, started, error }) {
    if (paused()) return;
    const rec = {
      ts: new Date(started).toISOString(),
      ms: Math.round(performance.now() - started.perf),
      page: location.pathname + location.search,
      kind,
      method: String(method || "GET").toUpperCase(),
      url: redactUrl(url),
      reqHeaders,
      reqBody,
      status,
      statusText,
      resType: resType || "",
      resBody: resBody == null ? null : redactText(resBody, MAX_RES_BODY),
      error: error || null,
    };
    add(rec).then(() => listeners.forEach((fn) => fn(rec))).catch(() => {});
  }

  function startClock() {
    const t = Date.now();
    const n = new Number(t);
    n.perf = performance.now();
    return n;
  }

  // Bọc window.fetch: trang vẫn nhận đúng response gốc; bản sao (clone) dùng để đọc body.
  function hookFetch(win = window) {
    const orig = win.fetch;
    if (!orig || orig.__tmApiRecorder) return;
    const wrapped = function (input, init = {}) {
      const started = startClock();
      const isReq = typeof Request !== "undefined" && input instanceof Request;
      const url = isReq ? input.url : String(input);
      const method = init.method || (isReq ? input.method : "GET");
      const reqHeaders = pickHeaders(init.headers || (isReq ? input.headers : null));
      const reqBody = bodyToText(init.body, MAX_REQ_BODY);
      const p = orig.apply(this, arguments);
      p.then(
        (res) => {
          const resType = res.headers.get("content-type") || "";
          const base = { kind: "fetch", method, url, reqHeaders, reqBody, status: res.status, statusText: res.statusText, resType, started };
          if (isStream(resType, url)) return save({ ...base, resBody: `[stream ${resType || "?"}: không đọc body]` });
          if (!isTextual(resType)) return save({ ...base, resBody: `[${resType} ${res.headers.get("content-length") || "?"}B]` });
          res.clone().text().then((t) => save({ ...base, resBody: t }), () => save({ ...base, resBody: null }));
        },
        (err) => save({ kind: "fetch", method, url, reqHeaders, reqBody, status: 0, started, error: String(err) }),
      );
      return p;
    };
    wrapped.__tmApiRecorder = true;
    win.fetch = wrapped;
  }

  // Bọc XMLHttpRequest (axios, jQuery… dùng XHR): ghi khi request xong (loadend).
  function hookXhr(win = window) {
    const P = win.XMLHttpRequest && win.XMLHttpRequest.prototype;
    if (!P || P.__tmApiRecorder) return;
    const { open, send, setRequestHeader } = P;

    P.open = function (method, url) {
      this.__tm = { method, url: String(url), headers: {} };
      return open.apply(this, arguments);
    };
    P.setRequestHeader = function (k, v) {
      if (this.__tm && KEEP_REQ_HEADERS.includes(String(k).toLowerCase())) this.__tm.headers[String(k).toLowerCase()] = String(v);
      return setRequestHeader.apply(this, arguments);
    };
    P.send = function (body) {
      const info = this.__tm;
      if (info) {
        const started = startClock();
        const reqBody = bodyToText(body, MAX_REQ_BODY);
        this.addEventListener("loadend", () => {
          const resType = this.getResponseHeader("content-type") || "";
          let resBody = null;
          try {
            if (this.responseType === "" || this.responseType === "text") resBody = isTextual(resType) ? this.responseText : `[${resType}]`;
            else if (this.responseType === "json") resBody = JSON.stringify(this.response);
            else resBody = `[${this.responseType} ${resType}]`;
          } catch { /* bỏ qua */ }
          save({ kind: "xhr", method: info.method, url: info.url, reqHeaders: info.headers, reqBody,
            status: this.status, statusText: this.statusText, resType, resBody, started,
            error: this.status === 0 ? "network / abort" : null });
        });
      }
      return send.apply(this, arguments);
    };
    P.__tmApiRecorder = true;
  }

  // EventSource (SSE): ghi 1 dòng khi mở luồng (URL, trạng thái mở / lỗi), không ghi từng sự kiện (luồng chạy mãi).
  function hookEventSource(win = window) {
    const Orig = win.EventSource;
    if (!Orig || Orig.__tmApiRecorder) return;
    function Wrapped(url, opts) {
      const es = new Orig(url, opts);
      const started = startClock();
      let done = false;
      const once = (status, error) => {
        if (done) return;
        done = true;
        save({ kind: "eventsource", method: "GET", url: String(url), reqHeaders: {}, reqBody: null,
          status, statusText: error ? "error" : "open", resType: "text/event-stream", resBody: "[stream: không đọc sự kiện]",
          started, error });
      };
      es.addEventListener("open", () => once(200));
      es.addEventListener("error", () => once(0, "eventsource error"));
      return es;
    }
    Wrapped.prototype = Orig.prototype;
    Object.assign(Wrapped, { CONNECTING: 0, OPEN: 1, CLOSED: 2, __tmApiRecorder: true });
    win.EventSource = Wrapped;
  }

  // Dùng chung: nút nổi góc dưới bên phải, cùng một kiểu cho mọi chương trình (lấy theo nút Jira, 09/12).
  // colors: { normal, hover, done, error, text } — mỗi chương trình chỉ đổi màu.
  const BASE_STYLE = {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    zIndex: "99999",
    border: "none",
    borderRadius: "8px",
    padding: "10px 16px",
    fontWeight: "600",
    fontSize: "14px",
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.4)",
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    transition: "all 0.2s ease",
  };

  // Tạo nút (nếu chưa có) với id; gọi lại thì trả nút cũ. onClick(btn) khi bấm.
  function floatingButton({ id, text, colors, onClick }) {
    let btn = document.getElementById(id);
    if (btn) return btn;
    btn = document.createElement("button");
    btn.id = id;
    btn.type = "button";
    btn.textContent = text;
    Object.assign(btn.style, BASE_STYLE, { backgroundColor: colors.normal, color: colors.text });
    btn.addEventListener("mouseenter", () => {
      if (btn.dataset.state === "flash" || btn.dataset.state === "error") return;
      btn.style.backgroundColor = colors.hover;
      btn.style.transform = "translateY(-2px)";
    });
    btn.addEventListener("mouseleave", () => {
      if (btn.dataset.state === "flash" || btn.dataset.state === "error") return;
      btn.style.backgroundColor = colors.normal;
      btn.style.transform = "translateY(0)";
    });
    btn.addEventListener("click", () => onClick(btn));
    document.body.appendChild(btn);
    return btn;
  }

  // Báo kết quả tạm (vd "✅ Đã copy") rồi trở lại chữ / màu cũ sau ms.
  function flash(btn, text, colors, ms = 2000) {
    const back = btn.dataset.label || btn.textContent;
    btn.dataset.label = back;
    btn.dataset.state = "flash";
    btn.textContent = text;
    btn.style.backgroundColor = colors.done;
    clearTimeout(Number(btn.dataset.timer));
    btn.dataset.timer = String(setTimeout(() => {
      btn.dataset.state = "";
      btn.textContent = btn.dataset.label;
      btn.style.backgroundColor = colors.normal;
    }, ms));
  }

  // Gom request theo endpoint (method + đường dẫn, số / uuid / chuỗi hex dài thay bằng :id) để thấy hệ thống có những API
  // nào, gọi bao nhiêu lần, từ trang nào, mã trạng thái, các tham số query / khoá JSON thường gặp.
  const ID_SEG = /^(\d+|[0-9a-f]{8}-[0-9a-f-]{27,}|[0-9a-f]{16,})$/i;

  function endpointOf(rawUrl) {
    try {
      const u = new URL(rawUrl, location.href);
      const path = u.pathname.split("/").map((s) => (ID_SEG.test(s) ? ":id" : s)).join("/");
      return { host: u.host, path, query: [...new Set(u.searchParams.keys())] };
    } catch {
      return { host: "", path: String(rawUrl), query: [] };
    }
  }

  const jsonKeys = (text) => {
    try {
      const v = JSON.parse(text);
      const o = Array.isArray(v) ? v[0] : v;
      return o && typeof o === "object" ? Object.keys(o) : [];
    } catch {
      return [];
    }
  };

  function summarize(records) {
    const map = new Map();
    for (const r of records) {
      const e = endpointOf(r.url);
      const key = `${r.method} ${e.host}${e.path}`;
      let s = map.get(key);
      if (!s) {
        s = { endpoint: key, method: r.method, host: e.host, path: e.path, count: 0, first: r.ts, last: r.ts,
          status: {}, pages: {}, query: new Set(), reqKeys: new Set(), resKeys: new Set(), msTotal: 0, days: new Set() };
        map.set(key, s);
      }
      s.count++;
      s.first = r.ts < s.first ? r.ts : s.first;
      s.last = r.ts > s.last ? r.ts : s.last;
      s.status[r.status] = (s.status[r.status] || 0) + 1;
      s.pages[r.page] = (s.pages[r.page] || 0) + 1;
      e.query.forEach((q) => s.query.add(q));
      jsonKeys(r.reqBody).forEach((k) => s.reqKeys.add(k));
      jsonKeys(r.resBody).forEach((k) => s.resKeys.add(k));
      s.msTotal += r.ms || 0;
      s.days.add(String(r.ts).slice(0, 10));
    }
    return [...map.values()]
      .map(({ msTotal, query, reqKeys, resKeys, days, ...s }) => ({
        ...s, avgMs: Math.round(msTotal / s.count), days: days.size,
        query: [...query], reqKeys: [...reqKeys], resKeys: [...resKeys],
      }))
      .sort((a, b) => b.count - a.count);
  }

  const stamp = () => new Date().toISOString().replace(/[-:]/g, "").replace("T", "").slice(0, 14);

  function download(name, text) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  // File JSON: { exportedAt, host, total, from, to, endpoints (tóm tắt), records (từng request) }.
  async function exportJson() {
    const records = await all();
    const data = {
      exportedAt: new Date().toISOString(),
      host: location.host,
      total: records.length,
      from: records[0] ? records[0].ts : null,
      to: records.length ? records[records.length - 1].ts : null,
      endpoints: summarize(records),
      records,
    };
    download(`hdc-api-${location.host}_${stamp()}.json`, JSON.stringify(data, null, 2));
    return records.length;
  }

  let total = 0;
  let COLORS = COLORS$1;
  const label = () => `${paused() ? "⏸️" : "📡"} API ${total}`;

  function refresh(btn) {
    btn.dataset.label = label();
    if (btn.dataset.state !== "flash") btn.textContent = btn.dataset.label;
  }

  function item(text, onClick) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    Object.assign(b.style, { display: "block", width: "100%", textAlign: "left", padding: "8px 12px", border: "none",
      background: "transparent", color: "#1D2125", font: "600 13px sans-serif", cursor: "pointer", borderRadius: "6px" });
    b.addEventListener("mouseenter", () => (b.style.background = "#E9E6FB"));
    b.addEventListener("mouseleave", () => (b.style.background = "transparent"));
    b.addEventListener("click", onClick);
    return b;
  }

  const mb = (b) => `${(b / 1048576).toFixed(1)} MB`;

  async function togglePanel(btn) {
    const old = document.getElementById(PANEL_ID);
    if (old) return old.remove();
    const p = document.createElement("div");
    p.id = PANEL_ID;
    Object.assign(p.style, { position: "fixed", right: "24px", bottom: "72px", zIndex: "99999", background: "#fff",
      borderRadius: "8px", boxShadow: "0 4px 12px rgba(0,0,0,0.4)", padding: "6px", minWidth: "240px" });
    const info = document.createElement("div");
    const bytes = await totalBytes().catch(() => 0);
    info.textContent = `${location.host}: đã ghi ${total} request · ${mb(bytes)} / ${mb(MAX_BYTES)} (giữ ${KEEP_DAYS} ngày, chỉ trong trình duyệt này)`;
    Object.assign(info.style, { font: "12px sans-serif", color: "#626F86", padding: "6px 12px" });
    p.append(
      info,
      item("⬇️ Export JSON", async () => { p.remove(); const n = await exportJson(); flash(btn, `✅ Đã export ${n}`, COLORS); }),
      item(paused() ? "▶️ Tiếp tục ghi" : "⏸️ Tạm dừng ghi", () => { setPaused(!paused()); p.remove(); refresh(btn); }),
      item("🗑️ Xoá dữ liệu đã ghi", async () => {
        p.remove();
        if (!confirm(`Xoá ${total} request đã ghi? Nên export trước.`)) return;
        await clear(); total = 0; refresh(btn);
      }),
    );
    document.body.appendChild(p);
  }

  // title: tên hiện khi rê chuột; colors: màu nút riêng của từng script (mặc định trong config.js).
  async function mountPanel({ title = "API Recorder", colors } = {}) {
    if (colors) COLORS = colors;
    const btn = floatingButton({ id: BUTTON_ID, text: "📡 API …", colors: COLORS, onClick: togglePanel });
    btn.title = `${title}: bấm để export / tạm dừng / xoá`;
    total = await count().catch(() => 0);
    refresh(btn);
    onRecord(() => { total++; refresh(btn); });
  }

  // Bộ ghi API dùng chung: mỗi script (src/scripts/*-api-recorder) chỉ khai báo trang web (meta.js) + tên / màu.

  const PRUNE_EVERY = 500; // tab mở lâu: cứ 500 request dọn lại (giới hạn ngày / số lượng / dung lượng)

  // Gọi ở document-start (@run-at): bọc fetch / XHR ngay, trước request đầu tiên của trang.
  function startRecorder({ title, colors } = {}) {
    hookFetch(window);
    hookXhr(window);
    hookEventSource(window);
    let added = 0;
    onRecord(() => { if (++added % PRUNE_EVERY === 0) prune().catch(() => {}); });
    const ui = () => { mountPanel({ title, colors }); prune().catch(() => {}); };
    if (document.body) ui();
    else document.addEventListener("DOMContentLoaded", ui, { once: true });
  }

  // Màu cam ArgoCD để phân biệt với HDC (tím) / xspace (xanh lá)
  startRecorder({
    title: "ArgoCD API Recorder",
    colors: { normal: "#EF7B4D", hover: "#F5A27F", done: "#4BCE97", error: "#DD2B0E", text: "#1D2125" },
  });

})();
