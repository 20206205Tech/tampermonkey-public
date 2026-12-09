// Hằng số của chương trình Jira Copy Issue URLs.
export const BUTTON_ID = "tm-copy-jira-urls-floating-btn";
export const BUTTON_TEXT = "📋 Copy URLs";
export const RESET_AFTER_MS = 2000;

// Dòng của danh sách issue (bảng cũ + lưới role="row" của Jira mới)
export const ROW_SELECTOR = 'table tbody tr, [role="row"]';
export const ISSUE_LINK_SELECTOR = 'a[href*="/browse/"]';
export const ALL_ISSUE_LINKS_SELECTOR = 'table tbody a[href*="/browse/"], [role="row"] a[href*="/browse/"]';
// Chữ của link là đúng mã issue (vd MRAG-1234): bỏ link tiêu đề / link khác trỏ cùng issue
export const ISSUE_KEY_RE = /^[A-Z]+-\d+$/;

export const COLORS = {
  normal: "#579DFF",
  hover: "#85B8FF",
  done: "#4BCE97",
  text: "#1D2125",
};

