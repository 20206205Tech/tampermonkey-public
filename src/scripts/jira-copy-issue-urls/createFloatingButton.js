import { BUTTON_ID, BUTTON_TEXT, BUTTON_STYLE, COLORS, RESET_AFTER_MS } from "./config.js";
import { getSelectedUrls } from "./getSelectedUrls.js";
import { copyText } from "../../shared/copyText.js";

function onClick(btn) {
  const urls = getSelectedUrls();
  if (urls.length === 0) {
    alert("Không tìm thấy URL nào trong danh sách!");
    return;
  }
  copyText(urls.join("\n"));

  btn.textContent = `✅ Đã copy (${urls.length})`;
  btn.style.backgroundColor = COLORS.done;
  setTimeout(() => {
    btn.textContent = BUTTON_TEXT;
    btn.style.backgroundColor = COLORS.normal;
  }, RESET_AFTER_MS);
}

// Nút nổi góc dưới bên phải; gọi lại nhiều lần cũng chỉ có 1 nút.
export function createFloatingButton() {
  if (document.getElementById(BUTTON_ID)) return;

  const btn = document.createElement("button");
  btn.id = BUTTON_ID;
  btn.type = "button";
  btn.textContent = BUTTON_TEXT;
  Object.assign(btn.style, BUTTON_STYLE);

  btn.addEventListener("mouseenter", () => {
    btn.style.backgroundColor = COLORS.hover;
    btn.style.transform = "translateY(-2px)";
  });
  btn.addEventListener("mouseleave", () => {
    btn.style.backgroundColor = COLORS.normal;
    btn.style.transform = "translateY(0)";
  });
  btn.addEventListener("click", () => onClick(btn));

  document.body.appendChild(btn);
}
