// Ghi lại request API của xspace.base.vn (embed lịch schedule…) nhiều ngày, export JSON (09/12, tách khỏi script HDC).
// Code chung: src/shared/api-recorder/.
export default {
  name: "xspace.base.vn API Recorder",
  description: "Ghi lại request API (GET / POST…) của xspace.base.vn nhiều ngày, export JSON để phân tích",
  version: "0.0.2",
  match: ["https://xspace.base.vn/*"],
  icon: "https://www.google.com/s2/favicons?sz=64&domain=base.vn",
  grant: ["none"],
  "run-at": "document-start",
};
