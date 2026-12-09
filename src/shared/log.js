// Code dùng chung giữa các chương trình: rollup gộp vào từng file .user.js (chỉ phần được import).
export function log(...args) {
  console.log("[tampermonkey-public]", ...args);
}
