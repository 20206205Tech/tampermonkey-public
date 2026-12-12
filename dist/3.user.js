// ==UserScript==
// @name         Chương trình 3
// @namespace    VuVanNghia
// @version      0.0.1
// @description  Ví dụ chương trình 3 (từ temp/)
// @author       VuVanNghia
// @homepageURL  https://github.com/20206205Tech/tampermonkey-public
// @updateURL    https://github.com/20206205Tech/tampermonkey-public/raw/build/dist/3.user.js
// @downloadURL  https://github.com/20206205Tech/tampermonkey-public/raw/build/dist/3.user.js
// @match        https://translate.google.com.vn/?sl=auto&tl=vi&op=translate
// @icon         https://www.google.com/s2/favicons?sz=64&domain=google.com.vn
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  // Code dùng chung giữa các chương trình: rollup gộp vào từng file .user.js (chỉ phần được import).
  function log(...args) {
    console.log("[tampermonkey-public]", ...args);
  }

  function main() {
    log("chương trình 3");
    alert("chương trình 3");
  }

  main();

})();
