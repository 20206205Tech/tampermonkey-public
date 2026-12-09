import { ROW_SELECTOR, ISSUE_LINK_SELECTOR, ALL_ISSUE_LINKS_SELECTOR, ISSUE_KEY_RE } from "./config.js";

// URL các issue đang tích chọn; không tích dòng nào thì lấy mọi issue trên danh sách hiện tại. Không trùng lặp.
export function getSelectedUrls() {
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
