// Header Tampermonkey (rollup.config.mjs ghép thành khối // ==UserScript==). Nguồn: temp/temp.js (09/12).
export default {
  name: "Jira Copy Selected Issue URLs",
  description: "Thêm nút nổi ở góc dưới bên phải để sao chép nhanh danh sách URL các task Jira",
  version: "0.0.2",
  match: ["https://keisapo-team.atlassian.net/*"],
  icon: "https://www.google.com/s2/favicons?sz=64&domain=atlassian.net",
  grant: ["GM_setClipboard"],
};
