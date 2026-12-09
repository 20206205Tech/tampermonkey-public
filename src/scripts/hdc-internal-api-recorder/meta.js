// Ghi lại mọi request API (fetch / XHR: GET, POST…) của internal.hdc-flowtech.com trong nhiều ngày / tuần, rồi export
// JSON để xem hệ thống có tự động hoá được không (yêu cầu 09/12). Dữ liệu chỉ nằm trong trình duyệt (IndexedDB).
export default {
  name: "API Recorder (HDC internal, xspace.base.vn)",
  description: "Ghi lại request API (GET / POST…) của internal.hdc-flowtech.com, xspace.base.vn nhiều ngày, export JSON để phân tích",
  version: "0.0.2",
  // Cả domain (không chỉ /report/report): trang khác của hệ thống cũng gọi API, cần thấy đủ luồng
  match: ["https://internal.hdc-flowtech.com/*", "https://xspace.base.vn/*"], // 09/12: thêm xspace.base.vn (embed schedule)
  icon: "https://www.google.com/s2/favicons?sz=64&domain=hdc-flowtech.com",
  grant: ["none"], // none = chạy thẳng trong trang → bọc được fetch / XMLHttpRequest của chính trang
  "run-at": "document-start", // bọc trước khi trang gọi API đầu tiên
};
