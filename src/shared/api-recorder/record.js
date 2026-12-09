import { PAUSE_KEY, MAX_RES_BODY } from "./config.js";
import { add } from "./store.js";
import { redactText, redactUrl } from "./redact.js";

const listeners = new Set();
export const onRecord = (fn) => listeners.add(fn);

export function paused() {
  try { return localStorage.getItem(PAUSE_KEY) === "1"; } catch { return false; }
}
export function setPaused(v) {
  try { v ? localStorage.setItem(PAUSE_KEY, "1") : localStorage.removeItem(PAUSE_KEY); } catch { /* bỏ qua */ }
}

// Đọc body response: chỉ dạng chữ (json / text / xml / html / csv); file nhị phân chỉ ghi kiểu + kích thước.
export function isTextual(contentType) {
  return !contentType || /json|text|xml|html|csv|javascript|urlencoded/i.test(contentType);
}

// Lưu 1 request đã xong. Lỗi lưu không được làm hỏng trang → nuốt lỗi.
export function save({ kind, method, url, reqHeaders, reqBody, status, statusText, resType, resBody, started, error }) {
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

export function startClock() {
  const t = Date.now();
  const n = new Number(t);
  n.perf = performance.now();
  return n;
}
