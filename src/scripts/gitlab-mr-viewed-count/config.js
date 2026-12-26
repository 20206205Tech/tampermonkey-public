export const BADGE_ID = "tm-gitlab-mr-viewed-count";
// Tab Changes: /<nhóm>/<project>/-/merge_requests/<iid>/diffs
export const DIFFS_URL_RE = /^(\/.+?\/-\/merge_requests\/\d+)\/diffs(?:\/|$)/;
// GitLab không báo khi tích Viewed (cùng tab không có sự kiện storage) nên đọc lại theo nhịp
export const POLL_MS = 1000;
// Lỗi mạng: chờ rồi mới gọi lại
export const RETRY_MS = 15000;
export const MAX_NAMES = 30;
export const COLORS = { normal: "#FC6D26", hover: "#FC6D26", done: "#4BCE97", error: "#9FADBC", text: "#1D2125" };
