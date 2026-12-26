// Header Tampermonkey. Yêu cầu 26/12: GitLab có ô tích "Viewed" từng file nhưng không có số đếm như GitHub ("3 / 10 files viewed").
export default {
  name: "GitLab MR Viewed Count",
  description: "Đếm số file đã tích Viewed trong tab Changes của merge request GitLab, giống GitHub (3 / 10 file đã xem)",
  version: "0.0.1",
  match: ["https://gitlab.com/*/-/merge_requests/*"],
  icon: "https://www.google.com/s2/favicons?sz=64&domain=gitlab.com",
  grant: ["none"],
};
