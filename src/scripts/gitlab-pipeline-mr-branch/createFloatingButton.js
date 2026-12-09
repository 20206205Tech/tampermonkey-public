import { BUTTON_ID, BUTTON_STYLE, COLORS, RESET_AFTER_MS } from "./config.js";
import { copyText } from "../../shared/copyText.js";

const label = (info) =>
  info.source === "mr" ? `🌿 !${info.iid} ${info.branch} → ${info.target}` : `🌿 ${info.branch}`;

// Nút nổi góc dưới bên phải: hiện nhánh, bấm để copy tên nhánh. Gọi lại thì cập nhật nút cũ.
export function showButton(info) {
  let btn = document.getElementById(BUTTON_ID);
  if (!btn) {
    btn = document.createElement("button");
    btn.id = BUTTON_ID;
    btn.type = "button";
    Object.assign(btn.style, BUTTON_STYLE);
    btn.addEventListener("mouseenter", () => { if (btn.dataset.state === "ok") btn.style.backgroundColor = COLORS.hover; });
    btn.addEventListener("mouseleave", () => { if (btn.dataset.state === "ok") btn.style.backgroundColor = COLORS.normal; });
    btn.addEventListener("click", () => {
      if (!btn.dataset.branch) return;
      copyText(btn.dataset.branch);
      btn.textContent = `✅ Đã copy: ${btn.dataset.branch}`;
      btn.style.backgroundColor = COLORS.done;
      setTimeout(() => {
        btn.textContent = btn.dataset.label;
        btn.style.backgroundColor = COLORS.normal;
      }, RESET_AFTER_MS);
    });
    document.body.appendChild(btn);
  }
  btn.dataset.state = "ok";
  btn.dataset.branch = info.branch;
  btn.dataset.label = label(info);
  btn.textContent = btn.dataset.label;
  btn.title = info.url ? `${info.url}\nBấm để copy tên nhánh` : "Bấm để copy tên nhánh";
  btn.style.backgroundColor = COLORS.normal;
  return btn;
}

export function showError(message) {
  const btn = showButton({ branch: "", source: "error" });
  btn.dataset.state = "error";
  btn.dataset.branch = "";
  btn.textContent = `⚠️ ${message}`;
  btn.style.backgroundColor = COLORS.error;
}
