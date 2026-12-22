// Ghi lại request API của xspace.base.vn (embed lịch schedule…) nhiều ngày, export JSON (09/12, tách khỏi script HDC).
// Code chung: src/shared/api-recorder/.
// 22/12: match mọi *.base.vn để ghi cả iframe của ứng dụng Lịch (embed?app=schedule, domain khác xspace) → tìm API tạo đơn
// làm thêm giờ. Mỗi domain lưu IndexedDB riêng và có nút riêng (nút trong khung iframe Lịch): export từ nút đó.
export default {
  name: "xspace.base.vn API Recorder",
  description: "Ghi lại request API (GET / POST…) của xspace.base.vn và các app *.base.vn (kể cả iframe Lịch), export JSON để phân tích",
  version: "0.0.3",
  match: ["https://*.base.vn/*"],
  icon: "https://www.google.com/s2/favicons?sz=64&domain=base.vn",
  grant: ["none"],
  "run-at": "document-start",
};
