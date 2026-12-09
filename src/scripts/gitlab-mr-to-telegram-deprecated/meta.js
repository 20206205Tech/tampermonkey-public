// Script cũ đã ngừng dùng (09/12): giữ trong git (legacy.user.js). Cài nhầm bản build → chỉ hiện thông báo.
export default {
  name: "[KHÔNG DÙNG] GitLab MR & CI/CD to Telegram",
  description: "Đã ngừng dùng: thông báo MR / CI/CD GitLab đã có RSS (gitlab-feed) gửi Telegram. Hãy gỡ script này.",
  version: "1.0.0",
  match: ["https://gitlab.com/*/-/merge_requests/*", "https://gitlab.com/*/-/pipelines/*"],
  icon: "https://www.google.com/s2/favicons?sz=64&domain=gitlab.com",
  grant: ["none"],
};
