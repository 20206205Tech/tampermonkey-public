// Thông tin header Tampermonkey của chương trình 3 (rollup.config.mjs ghép thành khối // ==UserScript==).
// updateURL / downloadURL / homepageURL / namespace / author tự điền nếu không ghi.
export default {
  name: "Chương trình 3",
  description: "Ví dụ chương trình 3 (từ temp/)",
  version: "0.0.1",
  match: ["https://translate.google.com.vn/?sl=auto&tl=vi&op=translate"],
  icon: "https://www.google.com/s2/favicons?sz=64&domain=google.com.vn",
  grant: ["none"],
};
