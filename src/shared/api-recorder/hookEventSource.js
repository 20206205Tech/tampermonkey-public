import { save, startClock } from "./record.js";

// EventSource (SSE): ghi 1 dòng khi mở luồng (URL, trạng thái mở / lỗi), không ghi từng sự kiện (luồng chạy mãi).
export function hookEventSource(win = window) {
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
