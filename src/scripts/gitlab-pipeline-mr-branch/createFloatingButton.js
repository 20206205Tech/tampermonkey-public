import { BUTTON_ID, COLORS, RESET_AFTER_MS, MAX_LABEL } from "./config.js";
import { floatingButton, flash } from "../../shared/floatingButton.js";

const cut = (s) => (s.length > MAX_LABEL ? `${s.slice(0, MAX_LABEL - 1)}…` : s);

function onClick(btn) {
  if (!btn.dataset.url) return;
  window.open(btn.dataset.url, "_blank", "noopener");
  flash(btn, "↗️ Đã mở ArgoCD", COLORS, RESET_AFTER_MS);
}

const button = () => floatingButton({ id: BUTTON_ID, text: "", colors: COLORS, onClick });

// Nút nổi góc dưới bên phải (cùng kiểu nút Jira): "🚀 userbe · stg", bấm mở trang ArgoCD.
// Không có app ArgoCD → nút xám, ghi lý do khi rê chuột.
export function showButton(info, argo) {
  const btn = button();
  btn.dataset.state = argo.url ? "" : "error";
  btn.dataset.url = argo.url;
  btn.dataset.label = argo.url ? `🚀 ${argo.repo} · ${argo.env}${info.tag ? ` · ${cut(info.branch)}` : ""}` : `🌿 ${cut(info.branch)}`;
  btn.textContent = btn.dataset.label;
  btn.style.backgroundColor = argo.url ? COLORS.normal : COLORS.disabled;
  btn.style.cursor = argo.url ? "pointer" : "default";
  const mr = info.source === "mr" ? `!${info.iid}: ${info.branch} → ${info.target}\n${info.url}\n` : `${info.tag ? "Tag" : "Nhánh"}: ${info.branch}\n`;
  btn.title = mr + (argo.url ? `Bấm để mở ArgoCD ${argo.env}:\n${argo.url}` : `Không mở ArgoCD: ${argo.reason}`);
  return btn;
}

export function showError(message) {
  const btn = button();
  btn.dataset.state = "error";
  btn.dataset.url = "";
  btn.textContent = `⚠️ ${message}`;
  btn.style.backgroundColor = COLORS.error;
}
