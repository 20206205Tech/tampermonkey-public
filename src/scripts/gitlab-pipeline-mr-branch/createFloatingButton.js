import { BUTTON_ID, COLORS, RESET_AFTER_MS, MAX_LABEL } from "./config.js";
import { copyText } from "../../shared/copyText.js";
import { floatingButton, flash } from "../../shared/floatingButton.js";

const cut = (s) => (s.length > MAX_LABEL ? `${s.slice(0, MAX_LABEL - 1)}…` : s);

function onClick(btn) {
  if (!btn.dataset.branch) return;
  copyText(btn.dataset.branch);
  flash(btn, "✅ Đã copy nhánh", COLORS, RESET_AFTER_MS);
}

// Nút nổi góc dưới bên phải (cùng kiểu nút Jira): hiện nhánh, bấm để copy. Gọi lại thì cập nhật nút cũ.
export function showButton(info) {
  const btn = floatingButton({ id: BUTTON_ID, text: "", colors: COLORS, onClick });
  btn.dataset.state = "";
  btn.dataset.branch = info.branch;
  btn.dataset.label = `🌿 ${cut(info.branch)}`;
  btn.textContent = btn.dataset.label;
  btn.style.backgroundColor = COLORS.normal;
  btn.title = info.source === "mr"
    ? `!${info.iid}: ${info.branch} → ${info.target}\n${info.url}\nBấm để copy tên nhánh`
    : `${info.branch}\nBấm để copy tên nhánh`;
  return btn;
}

export function showError(message) {
  const btn = floatingButton({ id: BUTTON_ID, text: "", colors: COLORS, onClick });
  btn.dataset.state = "error";
  btn.dataset.branch = "";
  btn.textContent = `⚠️ ${message}`;
  btn.style.backgroundColor = COLORS.error;
}
