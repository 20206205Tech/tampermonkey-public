// ==UserScript==
// @name         Jira Copy Selected Issue URLs
// @namespace    VuVanNghia
// @version      0.0.2
// @description  Thêm nút nổi ở góc dưới bên phải để sao chép nhanh danh sách URL các task Jira
// @author       VuVanNghia
// @homepageURL  https://github.com/20206205Tech/tampermonkey-public
// @updateURL    https://github.com/20206205Tech/tampermonkey-public/raw/build/dist/jira-copy-issue-urls.user.js
// @downloadURL  https://github.com/20206205Tech/tampermonkey-public/raw/build/dist/jira-copy-issue-urls.user.js
// @match        https://keisapo-team.atlassian.net/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=atlassian.net
// @grant        GM_setClipboard
// ==/UserScript==

(function () {
  'use strict';

  // Hằng số của chương trình Jira Copy Issue URLs.
  const BUTTON_ID = "tm-copy-jira-urls-floating-btn";
  const BUTTON_TEXT = "📋 Copy URLs";
  const RESET_AFTER_MS = 2000;

  // Dòng của danh sách issue (bảng cũ + lưới role="row" của Jira mới)
  const ROW_SELECTOR = 'table tbody tr, [role="row"]';
  const ISSUE_LINK_SELECTOR = 'a[href*="/browse/"]';
  const ALL_ISSUE_LINKS_SELECTOR = 'table tbody a[href*="/browse/"], [role="row"] a[href*="/browse/"]';
  // Chữ của link là đúng mã issue (vd MRAG-1234): bỏ link tiêu đề / link khác trỏ cùng issue
  const ISSUE_KEY_RE = /^[A-Z]+-\d+$/;

  const COLORS = {
    normal: "#579DFF",
    hover: "#85B8FF",
    done: "#4BCE97",
    text: "#1D2125",
  };

  // URL các issue đang tích chọn; không tích dòng nào thì lấy mọi issue trên danh sách hiện tại. Không trùng lặp.
  function getSelectedUrls() {
    const urls = [];
    document.querySelectorAll(ROW_SELECTOR).forEach((row) => {
      const checkbox = row.querySelector('input[type="checkbox"]');
      const issueLink = row.querySelector(ISSUE_LINK_SELECTOR);
      if (issueLink && checkbox && checkbox.checked) urls.push(issueLink.href);
    });

    if (urls.length === 0) {
      document.querySelectorAll(ALL_ISSUE_LINKS_SELECTOR).forEach((link) => {
        if (ISSUE_KEY_RE.test(link.textContent.trim())) urls.push(link.href);
      });
    }
    return [...new Set(urls)];
  }

  // Dùng chung: ghi vào clipboard: GM_setClipboard (Tampermonkey, @grant) nếu có, không thì Clipboard API của trình duyệt.
  function copyText(text) {
    if (typeof GM_setClipboard !== "undefined") {
      GM_setClipboard(text);
    } else {
      navigator.clipboard.writeText(text);
    }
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
  function createFloatingButton() {
    floatingButton({ id: BUTTON_ID, text: BUTTON_TEXT, colors: COLORS, onClick }).dataset.label = BUTTON_TEXT;
  }

  function main() {
    // Jira là SPA: chuyển trang có thể xoá nút → theo dõi DOM, thiếu nút thì tạo lại
    new MutationObserver(() => createFloatingButton()).observe(document.body, { childList: true, subtree: true });
    createFloatingButton();
  }

  main();

})();
