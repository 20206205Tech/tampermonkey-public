import { SECRET_KEY_RE, KEEP_REQ_HEADERS } from "./config.js";

const MASK = "***";

// Che giá trị của khoá bí mật trong object / mảng JSON (đệ quy).
export function redactJson(value) {
  if (Array.isArray(value)) return value.map(redactJson);
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = SECRET_KEY_RE.test(k) ? MASK : redactJson(v);
    return out;
  }
  return value;
}

// Body dạng chữ: JSON → che theo khoá; form urlencoded → che theo tên trường; khác → giữ, cắt độ dài.
export function redactText(text, max) {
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
export function redactUrl(url) {
  try {
    const u = new URL(url, location.href);
    for (const k of [...u.searchParams.keys()]) if (SECRET_KEY_RE.test(k)) u.searchParams.set(k, MASK);
    return u.toString();
  } catch {
    return String(url);
  }
}

// Chỉ giữ vài header vô hại.
export function pickHeaders(headers) {
  const out = {};
  const add = (k, v) => { if (KEEP_REQ_HEADERS.includes(String(k).toLowerCase())) out[String(k).toLowerCase()] = String(v); };
  if (!headers) return out;
  if (typeof headers.forEach === "function" && !Array.isArray(headers)) headers.forEach((v, k) => add(k, v));
  else if (Array.isArray(headers)) headers.forEach(([k, v]) => add(k, v));
  else Object.entries(headers).forEach(([k, v]) => add(k, v));
  return out;
}

// Body request bất kỳ (string, URLSearchParams, FormData, Blob…) → chữ đã che.
export function bodyToText(body, max) {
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
