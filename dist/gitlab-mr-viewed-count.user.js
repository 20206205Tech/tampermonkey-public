// ==UserScript==
// @name         GitLab MR Viewed Count
// @namespace    VuVanNghia
// @version      0.0.1
// @description  Đếm số file đã tích Viewed trong tab Changes của merge request GitLab, giống GitHub (3 / 10 file đã xem)
// @author       VuVanNghia
// @homepageURL  https://github.com/20206205Tech/tampermonkey-public
// @updateURL    https://github.com/20206205Tech/tampermonkey-public/raw/build/dist/gitlab-mr-viewed-count.user.js
// @downloadURL  https://github.com/20206205Tech/tampermonkey-public/raw/build/dist/gitlab-mr-viewed-count.user.js
// @match        https://gitlab.com/*/-/merge_requests/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=gitlab.com
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const BADGE_ID = "tm-gitlab-mr-viewed-count";
  // Tab Changes: /<nhóm>/<project>/-/merge_requests/<iid>/diffs
  const DIFFS_URL_RE = /^(\/.+?\/-\/merge_requests\/\d+)\/diffs(?:\/|$)/;
  // GitLab không báo khi tích Viewed (cùng tab không có sự kiện storage) nên đọc lại theo nhịp
  const POLL_MS = 1000;
  // Lỗi mạng: chờ rồi mới gọi lại
  const RETRY_MS = 15000;
  const MAX_NAMES = 30;
  const COLORS = { normal: "#FC6D26", hover: "#FC6D26", done: "#4BCE97", text: "#1D2125" };

  // GitLab lưu file đã tích ở localStorage "code-review-<đường dẫn MR>" = [code_review_id, …]
  // (app/assets/javascripts/diffs/stores/code_review.js). File đổi nội dung thì code_review_id đổi, nên tích cũ tự mất.
  function viewedIds(mrPath) {
    try {
      return new Set(JSON.parse(localStorage.getItem(`code-review-${mrPath}`)) || []);
    } catch {
      return new Set();
    }
  }

  // Mọi file của MR, kể cả file GitLab chưa tải ra màn hình
  async function getFiles(mrPath) {
    const res = await fetch(`${mrPath}/diffs_metadata.json`, { credentials: "same-origin", headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`GitLab ${res.status}`);
    const { diff_files: files = [] } = await res.json();
    return files.map((f) => ({ id: f.code_review_id, path: f.new_path || f.old_path }));
  }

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

  let mrPath = "";
  let files = null; // null: chưa tải được
  let retryAt = 0;

  async function load(path) {
    retryAt = Date.now() + RETRY_MS;
    try {
      const list = await getFiles(path);
      if (path === mrPath) files = list; // đã chuyển sang MR khác thì bỏ
    } catch (err) {
      console.warn("[gitlab-mr-viewed-count]", err);
    }
    render();
  }

  function render() {
    const old = document.getElementById(BADGE_ID);
    if (!mrPath || !files?.length) return old?.remove();
    const ids = viewedIds(mrPath);
    const left = files.filter((f) => !ids.has(f.id));
    const badge = floatingButton({ id: BADGE_ID, text: "", colors: COLORS, onClick: () => {} });
    const label = `👁 ${files.length - left.length} / ${files.length} file đã xem`;
    if (badge.textContent === label) return undefined;
    badge.textContent = label;
    // Nằm trên nút ArgoCD của gitlab-pipeline-mr-branch. state "error": tắt hiệu ứng rê chuột của nút dùng chung
    Object.assign(badge.style, { bottom: "72px", cursor: "default", backgroundColor: left.length ? COLORS.normal : COLORS.done });
    badge.dataset.state = "error";
    const more = left.length > MAX_NAMES ? `\n… và ${left.length - MAX_NAMES} file nữa` : "";
    badge.title = left.length ? `Chưa xem:\n${left.slice(0, MAX_NAMES).map((f) => f.path).join("\n")}${more}` : "Đã xem hết";
    return undefined;
  }

  function tick() {
    // GitLab đổi tab không tải lại trang, nên kiểm tra URL theo nhịp
    const path = location.pathname.match(DIFFS_URL_RE)?.[1] || "";
    if (path !== mrPath) {
      mrPath = path;
      files = null;
      retryAt = 0;
    }
    if (mrPath && !files && Date.now() >= retryAt) load(mrPath);
    render();
  }

  setInterval(tick, POLL_MS);
  tick();

})();
