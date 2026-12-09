import { BUTTON_ID, PANEL_ID, COLORS as DEFAULT_COLORS, KEEP_DAYS, MAX_BYTES } from "./config.js";
import { floatingButton, flash } from "../floatingButton.js";
import { count, clear, totalBytes } from "./store.js";
import { paused, setPaused, onRecord } from "./record.js";
import { exportJson } from "./exportJson.js";

let total = 0;
let COLORS = DEFAULT_COLORS;
const label = () => `${paused() ? "⏸️" : "📡"} API ${total}`;

function refresh(btn) {
  btn.dataset.label = label();
  if (btn.dataset.state !== "flash") btn.textContent = btn.dataset.label;
}

function item(text, onClick) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = text;
  Object.assign(b.style, { display: "block", width: "100%", textAlign: "left", padding: "8px 12px", border: "none",
    background: "transparent", color: "#1D2125", font: "600 13px sans-serif", cursor: "pointer", borderRadius: "6px" });
  b.addEventListener("mouseenter", () => (b.style.background = "#E9E6FB"));
  b.addEventListener("mouseleave", () => (b.style.background = "transparent"));
  b.addEventListener("click", onClick);
  return b;
}

const mb = (b) => `${(b / 1048576).toFixed(1)} MB`;

async function togglePanel(btn) {
  const old = document.getElementById(PANEL_ID);
  if (old) return old.remove();
  const p = document.createElement("div");
  p.id = PANEL_ID;
  Object.assign(p.style, { position: "fixed", right: "24px", bottom: "72px", zIndex: "99999", background: "#fff",
    borderRadius: "8px", boxShadow: "0 4px 12px rgba(0,0,0,0.4)", padding: "6px", minWidth: "240px" });
  const info = document.createElement("div");
  const bytes = await totalBytes().catch(() => 0);
  info.textContent = `${location.host}: đã ghi ${total} request · ${mb(bytes)} / ${mb(MAX_BYTES)} (giữ ${KEEP_DAYS} ngày, chỉ trong trình duyệt này)`;
  Object.assign(info.style, { font: "12px sans-serif", color: "#626F86", padding: "6px 12px" });
  p.append(
    info,
    item("⬇️ Export JSON", async () => { p.remove(); const n = await exportJson(); flash(btn, `✅ Đã export ${n}`, COLORS); }),
    item(paused() ? "▶️ Tiếp tục ghi" : "⏸️ Tạm dừng ghi", () => { setPaused(!paused()); p.remove(); refresh(btn); }),
    item("🗑️ Xoá dữ liệu đã ghi", async () => {
      p.remove();
      if (!confirm(`Xoá ${total} request đã ghi? Nên export trước.`)) return;
      await clear(); total = 0; refresh(btn);
    }),
  );
  document.body.appendChild(p);
}

// title: tên hiện khi rê chuột; colors: màu nút riêng của từng script (mặc định trong config.js).
export async function mountPanel({ title = "API Recorder", colors } = {}) {
  if (colors) COLORS = colors;
  const btn = floatingButton({ id: BUTTON_ID, text: "📡 API …", colors: COLORS, onClick: togglePanel });
  btn.title = `${title}: bấm để export / tạm dừng / xoá`;
  total = await count().catch(() => 0);
  refresh(btn);
  onRecord(() => { total++; refresh(btn); });
}
