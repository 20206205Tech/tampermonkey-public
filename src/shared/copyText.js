// Dùng chung: ghi vào clipboard: GM_setClipboard (Tampermonkey, @grant) nếu có, không thì Clipboard API của trình duyệt.
export function copyText(text) {
  if (typeof GM_setClipboard !== "undefined") {
    GM_setClipboard(text);
  } else {
    navigator.clipboard.writeText(text);
  }
}
