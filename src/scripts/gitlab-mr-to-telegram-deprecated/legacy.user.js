// LƯU TRỮ (09/12): mã cũ, KHÔNG build, KHÔNG import. Đã thay bằng RSS GitLab → Telegram (gitlab-feed trên VPS).
// Bản build dist/gitlab-mr-to-telegram-deprecated.user.js chỉ hiện thông báo (main.js), không gửi gì.
// ==UserScript==
// @name         GitLab MR & CI/CD to Telegram
// @namespace    http://tampermonkey.net/
// @version      2026-11-23
// @description  Lưu URL MR & CI/CD Pipeline GitLab và gửi Telegram nếu chưa tồn tại trong bộ nhớ
// @author       You
// @match        https://gitlab.com/*/-/merge_requests/*
// @match        https://gitlab.com/*/-/pipelines/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=gitlab.com
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @connect      api.telegram.org
// ==/UserScript==

(function () {
    'use strict';

    // Điền thông tin bot từ file telegram.env của bạn
//    const TELEGRAM_BOT_TOKEN = 'YOUR_BOT_TOKEN';

    const TELEGRAM_CHAT_ID = 'CHAT_ID'; // đã xoá id thật (repo public)
    const STORAGE_KEY = 'seen_gitlab_urls';

    const TYPE_CONFIG = {
        merge_requests: { icon: '🔀', label: 'MR' },
        pipelines: { icon: '🚀', label: 'CI/CD' },
    };

    function checkAndSendUrl() {
        // 1. Lấy URL chuẩn của MR hoặc CI/CD Pipeline
        const match = window.location.href.match(
            /^https:\/\/gitlab\.com\/(\S+?)\/-\/(merge_requests|pipelines)\/(\d+)/
        );
        if (!match) return;

        const cleanUrl = match[0];
        const type = match[2];
        const { icon } = TYPE_CONFIG[type];

        // 2. Kiểm tra URL trong bộ nhớ
        const seenUrls = GM_getValue(STORAGE_KEY, []);
        if (seenUrls.includes(cleanUrl)) {
            return;
        }

        // 3. Gửi Telegram kèm icon phân biệt (giữ <code> để chạm copy nhanh)
        const text = `${icon} <code>${cleanUrl}</code>`;

        GM_xmlhttpRequest({
            method: 'POST',
            url: `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
            headers: { 'Content-Type': 'application/json' },
            data: JSON.stringify({
                chat_id: TELEGRAM_CHAT_ID,
                text: text,
                parse_mode: 'HTML',
                disable_notification: false,
            }),
            onload: function (res) {
                if (res.status >= 200 && res.status < 300) {
                    const updatedUrls = GM_getValue(STORAGE_KEY, []);
                    if (!updatedUrls.includes(cleanUrl)) {
                        updatedUrls.push(cleanUrl);
                        GM_setValue(STORAGE_KEY, updatedUrls);
                    }
                    console.log(`[GitLab-Telegram] Đã gửi (${type}):`, cleanUrl);
                } else {
                    console.error('[GitLab-Telegram] Lỗi Telegram API:', res.status, res.responseText);
                }
            },
            onerror: function (err) {
                console.error('[GitLab-Telegram] Lỗi mạng khi gửi Telegram:', err);
            },
        });
    }

    // Chạy khi mở trang trực tiếp
    checkAndSendUrl();

    // Bắt sự kiện chuyển trang SPA trên GitLab (ví dụ bấm từ MR sang Pipeline mà không reload)
    let lastHref = window.location.href;
    const observer = new MutationObserver(() => {
        if (window.location.href !== lastHref) {
            lastHref = window.location.href;
            checkAndSendUrl();
        }
    });
    observer.observe(document.body, { childList: true, subtree: true });
})();