import { floatingButton, flash } from "../../shared/floatingButton.js";

// deploy=all: bấm SYNC trên thanh công cụ app → panel Sync: chọn "all" resource → SYNCHRONIZE.
// Xong thì bỏ deploy khỏi URL (tải lại trang không sync lần nữa). Tìm nút theo chữ hiển thị vì ArgoCD đổi class giữa các bản.
const COLORS = { normal: "#EF7B4D", hover: "#F5A27F", done: "#4BCE97", error: "#DD2B0E", text: "#1D2125" };
const WAIT_MS = 30000;

const params = new URLSearchParams(location.search);
const mode = params.get("deploy");
const app = (location.pathname.match(/\/applications\/(?:[^/]+\/)?([^/?#]+)$/) || [])[1] || "";

const status = (text, error = false) => {
  const btn = floatingButton({ id: "argocd-auto-sync", text, colors: COLORS, onClick: () => {} });
  btn.textContent = text;
  btn.style.backgroundColor = error ? COLORS.error : COLORS.normal;
  btn.style.cursor = "default";
  return btn;
};

const label = (el) => (el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
const visible = (el) => el.offsetParent !== null || el.getClientRects().length > 0;

// Phần tử bấm được có chữ đúng bằng một trong các chữ (không phân biệt hoa thường), trong root
function find(texts, root = document, selector = "button, a, .argo-button") {
  return [...root.querySelectorAll(selector)].find((el) => visible(el) && !el.disabled && texts.includes(label(el)));
}

function waitFor(fn, ms = WAIT_MS) {
  return new Promise((resolve, reject) => {
    const t0 = Date.now();
    const tick = () => {
      const el = fn();
      if (el) return resolve(el);
      if (Date.now() - t0 > ms) return reject(new Error("hết giờ chờ"));
      setTimeout(tick, 300);
    };
    tick();
  });
}

function dropParam() {
  params.delete("deploy");
  const q = params.toString();
  history.replaceState(history.state, "", location.pathname + (q ? `?${q}` : "") + location.hash);
}

async function run() {
  if (location.hostname !== "dev2.argocd.hdc-flowtech.com" && !app.endsWith("-stg")) {
    status(`⛔ Không tự sync ${app || "app này"} (chỉ dev / stg)`, true);
    return;
  }
  dropParam();
  try {
    status(`⏳ Đang mở Sync ${app}…`);
    (await waitFor(() => find(["sync"]))).click();
    const go = await waitFor(() => find(["synchronize"]));
    const panel = go.closest('[class*="sliding-panel"]') || document.body;   // chỉ tìm "all" trong panel Sync
    const all = find(["all"], panel, "a, button, span");
    if (all) all.click();
    (await waitFor(() => find(["synchronize"]))).click();
    flash(status(""), `✅ Đã bấm Synchronize ${app}`, COLORS, 8000);
  } catch (err) {
    status(`⚠️ Không tự sync được ${app}: ${err.message}`, true);
    console.warn("[argocd-auto-sync]", err);
  }
}

if (mode === "all" && app) run();
