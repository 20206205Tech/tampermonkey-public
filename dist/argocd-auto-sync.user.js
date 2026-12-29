// ==UserScript==
// @name         ArgoCD Auto Sync
// @namespace    VuVanNghia
// @version      0.0.1
// @description  Trang app ArgoCD có tham số deploy=all: tự bấm Sync (mọi resource) rồi Synchronize; không chạy với prod
// @author       VuVanNghia
// @homepageURL  https://github.com/20206205Tech/tampermonkey-public
// @updateURL    https://github.com/20206205Tech/tampermonkey-public/raw/build/dist/argocd-auto-sync.user.js
// @downloadURL  https://github.com/20206205Tech/tampermonkey-public/raw/build/dist/argocd-auto-sync.user.js
// @match        https://dev2.argocd.hdc-flowtech.com/applications/*
// @match        https://deploy.musashino-rag.io.vn/applications/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=argo-cd.readthedocs.io
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  // Dùng chung: nút nổi góc dưới bên phải, cùng một kiểu cho mọi chương trình (lấy theo nút Jira, 09/12).
  // colors: { normal, hover, done, error, text } — mỗi chương trình chỉ đổi màu.
  const BASE_STYLE = {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    zIndex: "99999",
    border: "none",
    borderRadius: "8px",
    padding: "10px 16px",
    fontWeight: "600",
    fontSize: "14px",
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.4)",
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    transition: "all 0.2s ease",
  };

  // Tạo nút (nếu chưa có) với id; gọi lại thì trả nút cũ. onClick(btn) khi bấm.
  function floatingButton({ id, text, colors, onClick }) {
    let btn = document.getElementById(id);
    if (btn) return btn;
    btn = document.createElement("button");
    btn.id = id;
    btn.type = "button";
    btn.textContent = text;
    Object.assign(btn.style, BASE_STYLE, { backgroundColor: colors.normal, color: colors.text });
    btn.addEventListener("mouseenter", () => {
      if (btn.dataset.state === "flash" || btn.dataset.state === "error") return;
      btn.style.backgroundColor = colors.hover;
      btn.style.transform = "translateY(-2px)";
    });
    btn.addEventListener("mouseleave", () => {
      if (btn.dataset.state === "flash" || btn.dataset.state === "error") return;
      btn.style.backgroundColor = colors.normal;
      btn.style.transform = "translateY(0)";
    });
    btn.addEventListener("click", () => onClick(btn));
    document.body.appendChild(btn);
    return btn;
  }

  // Báo kết quả tạm (vd "✅ Đã copy") rồi trở lại chữ / màu cũ sau ms.
  function flash(btn, text, colors, ms = 2000) {
    const back = btn.dataset.label || btn.textContent;
    btn.dataset.label = back;
    btn.dataset.state = "flash";
    btn.textContent = text;
    btn.style.backgroundColor = colors.done;
    clearTimeout(Number(btn.dataset.timer));
    btn.dataset.timer = String(setTimeout(() => {
      btn.dataset.state = "";
      btn.textContent = btn.dataset.label;
      btn.style.backgroundColor = colors.normal;
    }, ms));
  }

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

})();
