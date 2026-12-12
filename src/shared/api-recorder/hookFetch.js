import { MAX_REQ_BODY } from "./config.js";
import { save, isTextual, isStream, startClock } from "./record.js";
import { pickHeaders, bodyToText } from "./redact.js";

// Bọc window.fetch: trang vẫn nhận đúng response gốc; bản sao (clone) dùng để đọc body.
export function hookFetch(win = window) {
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
