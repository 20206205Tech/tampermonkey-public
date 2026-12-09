import { createFloatingButton } from "./createFloatingButton.js";

function main() {
  // Jira là SPA: chuyển trang có thể xoá nút → theo dõi DOM, thiếu nút thì tạo lại
  new MutationObserver(() => createFloatingButton()).observe(document.body, { childList: true, subtree: true });
  createFloatingButton();
}

main();
