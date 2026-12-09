// Ghi lại mọi request API (fetch / XHR: GET, POST…) của internal.hdc-flowtech.com trong nhiều ngày / tuần, rồi export
// JSON để xem hệ thống có tự động hoá được không (yêu cầu 09/12). Dữ liệu chỉ nằm trong trình duyệt (IndexedDB).
// Code chung: src/shared/api-recorder/. xspace.base.vn: script riêng xspace-api-recorder (tách 09/12).
export default {
  name: "HDC Internal API Recorder",
  description: "Ghi lại request API (GET / POST…) của internal.hdc-flowtech.com nhiều ngày, export JSON để phân tích",
  version: "0.0.3",
  match: ["https://internal.hdc-flowtech.com/*"],
  icon: "https://www.google.com/s2/favicons?sz=64&domain=hdc-flowtech.com",
  grant: ["none"], // none = chạy thẳng trong trang → bọc được fetch / XMLHttpRequest của chính trang
  "run-at": "document-start", // bọc trước khi trang gọi API đầu tiên
};
