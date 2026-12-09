import { hookFetch } from "./hookFetch.js";
import { hookXhr } from "./hookXhr.js";
import { prune } from "./store.js";
import { mountPanel } from "./panel.js";

function main() {
  // document-start: bọc ngay, trước khi trang gọi API
  hookFetch(window);
  hookXhr(window);
  const ui = () => { mountPanel(); prune().catch(() => {}); };
  if (document.body) ui();
  else document.addEventListener("DOMContentLoaded", ui, { once: true });
}

main();
