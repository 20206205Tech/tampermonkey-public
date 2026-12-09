import { MAX_REQ_BODY } from "./config.js";
import { save, isTextual, startClock } from "./record.js";
import { bodyToText } from "./redact.js";
import { KEEP_REQ_HEADERS } from "./config.js";

// Bọc XMLHttpRequest (axios, jQuery… dùng XHR): ghi khi request xong (loadend).
export function hookXhr(win = window) {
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
