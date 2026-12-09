import { BUTTON_ID, BUTTON_TEXT, COLORS, RESET_AFTER_MS } from "./config.js";
import { getSelectedUrls } from "./getSelectedUrls.js";
import { copyText } from "../../shared/copyText.js";
import { floatingButton, flash } from "../../shared/floatingButton.js";

function onClick(btn) {
  const urls = getSelectedUrls();
  if (urls.length === 0) {
    alert("Không tìm thấy URL nào trong danh sách!");
    return;
  }
  copyText(urls.join("\n"));
  flash(btn, `✅ Đã copy (${urls.length})`, COLORS, RESET_AFTER_MS);
}

// Nút nổi góc dưới bên phải; gọi lại nhiều lần cũng chỉ có 1 nút.
export function createFloatingButton() {
  floatingButton({ id: BUTTON_ID, text: BUTTON_TEXT, colors: COLORS, onClick }).dataset.label = BUTTON_TEXT;
}
