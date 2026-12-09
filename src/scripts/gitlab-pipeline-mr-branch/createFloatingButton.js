import { BUTTON_ID, COLORS, RESET_AFTER_MS, MAX_LABEL, OPEN_URL } from "./config.js";
import { floatingButton, flash } from "../../shared/floatingButton.js";

const cut = (s) => (s.length > MAX_LABEL ? `${s.slice(0, MAX_LABEL - 1)}…` : s);

function onClick(btn) {
  if (!btn.dataset.branch) return;
  window.open(OPEN_URL.replace("{branch}", encodeURIComponent(btn.dataset.branch)), "_blank", "noopener");
  flash(btn, "↗️ Đã mở", COLORS, RESET_AFTER_MS);
}

// Nút nổi góc dưới bên phải (cùng kiểu nút Jira): hiện nhánh, bấm để mở OPEN_URL với nhánh đó. Gọi lại thì cập nhật nút cũ.
export function showButton(info) {
  const btn = floatingButton({ id: BUTTON_ID, text: "", colors: COLORS, onClick });
  btn.dataset.state = "";
  btn.dataset.branch = info.branch;
  btn.dataset.label = `🌿 ${cut(info.branch)}`;
  btn.textContent = btn.dataset.label;
  btn.style.backgroundColor = COLORS.normal;
  btn.title = info.source === "mr"
    ? `!${info.iid}: ${info.branch} → ${info.target}\n${info.url}\nBấm để mở trang của nhánh`
    : `${info.branch}\nBấm để mở trang của nhánh`;
  return btn;
}

export function showError(message) {
  const btn = floatingButton({ id: BUTTON_ID, text: "", colors: COLORS, onClick });
  btn.dataset.state = "error";
  btn.dataset.branch = "";
  btn.textContent = `⚠️ ${message}`;
  btn.style.backgroundColor = COLORS.error;
}
