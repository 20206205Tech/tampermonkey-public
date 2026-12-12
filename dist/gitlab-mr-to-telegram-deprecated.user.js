// ==UserScript==
// @name         [KHÔNG DÙNG] GitLab MR & CI/CD to Telegram
// @namespace    VuVanNghia
// @version      1.0.0
// @description  Đã ngừng dùng: thông báo MR / CI/CD GitLab đã có RSS (gitlab-feed) gửi Telegram. Hãy gỡ script này.
// @author       VuVanNghia
// @homepageURL  https://github.com/20206205Tech/tampermonkey-public
// @updateURL    https://github.com/20206205Tech/tampermonkey-public/raw/build/dist/gitlab-mr-to-telegram-deprecated.user.js
// @downloadURL  https://github.com/20206205Tech/tampermonkey-public/raw/build/dist/gitlab-mr-to-telegram-deprecated.user.js
// @match        https://gitlab.com/*/-/merge_requests/*
// @match        https://gitlab.com/*/-/pipelines/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=gitlab.com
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

  // Cài nhầm script đã ngừng dùng: không gửi Telegram, chỉ báo (góc trên phải, không đè nút pipeline ở góc dưới).
  // Bấm vào thông báo để ẩn trong lần mở trang này.
  const ID = "tm-gitlab-mr-to-telegram-deprecated";
  const TEXT = "⚠️ Script \"GitLab MR & CI/CD to Telegram\" đã ngừng dùng: đã có RSS GitLab → Telegram. Hãy gỡ trong Tampermonkey (bấm để ẩn)";
  const COLORS = { normal: "#FFE380", hover: "#F8E6A0", text: "#1D2125" };

  function main() {
    console.warn("[gitlab-mr-to-telegram]", TEXT);
    const btn = floatingButton({ id: ID, text: TEXT, colors: COLORS, onClick: (b) => b.remove() });
    Object.assign(btn.style, { top: "24px", bottom: "auto", maxWidth: "420px", whiteSpace: "normal", textAlign: "left" });
  }

  main();

})();
