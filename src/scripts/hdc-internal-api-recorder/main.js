import { hookFetch } from "./hookFetch.js";
import { hookXhr } from "./hookXhr.js";
import { onRecord } from "./record.js";
import { prune } from "./store.js";
import { mountPanel } from "./panel.js";

const PRUNE_EVERY = 500; // tab mở lâu: cứ 500 request dọn lại (giới hạn ngày / số lượng / dung lượng)

function main() {
  // document-start: bọc ngay, trước khi trang gọi API
  hookFetch(window);
  hookXhr(window);
  let added = 0;
  onRecord(() => { if (++added % PRUNE_EVERY === 0) prune().catch(() => {}); });
  const ui = () => { mountPanel(); prune().catch(() => {}); };
  if (document.body) ui();
  else document.addEventListener("DOMContentLoaded", ui, { once: true });
}

main();
