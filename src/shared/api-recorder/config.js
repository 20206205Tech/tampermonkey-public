// Hằng số dùng chung của các script API Recorder (mỗi trang web một script, 09/12).
// DB_NAME giữ nguyên: IndexedDB tách theo trang web sẵn, dữ liệu đã ghi trước khi tách script vẫn còn.
export const DB_NAME = "tm-hdc-api-recorder";
export const STORE = "requests";
export const PAUSE_KEY = "tm-hdc-api-recorder-paused"; // localStorage: "1" = tạm dừng ghi

export const KEEP_DAYS = 90; // tự xoá bản ghi cũ hơn
export const MAX_RECORDS = 200000; // quá thì xoá bớt bản ghi cũ nhất
export const MAX_BYTES = 200 * 1024 * 1024; // tổng dung lượng tối đa mỗi trang web (≈ 200 MB), quá thì xoá bản cũ nhất
export const MAX_REQ_BODY = 20000; // ký tự, cắt bớt body request
export const MAX_RES_BODY = 50000; // ký tự, cắt bớt body response

// Tên trường / header bị che khi lưu (mật khẩu, token, cookie…). So theo TÊN khoá, không đọc nội dung.
export const SECRET_KEY_RE = /pass(word)?|pwd|token|secret|authorization|cookie|api[-_]?key|otp|session/i;
// Header request được lưu (còn lại bỏ, tránh lưu cookie / auth)
export const KEEP_REQ_HEADERS = ["content-type", "accept", "x-requested-with"];

export const BUTTON_ID = "tm-hdc-api-recorder-btn";
export const PANEL_ID = "tm-hdc-api-recorder-panel";
export const COLORS = { normal: "#8F7EE7", hover: "#B8ACF6", done: "#4BCE97", error: "#DD2B0E", text: "#1D2125" };
