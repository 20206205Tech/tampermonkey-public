// Bộ ghi API dùng chung: mỗi script (src/scripts/*-api-recorder) chỉ khai báo trang web (meta.js) + tên / màu.
import { hookFetch } from "./hookFetch.js";
import { hookXhr } from "./hookXhr.js";
import { hookEventSource } from "./hookEventSource.js";
import { onRecord } from "./record.js";
import { prune } from "./store.js";
import { mountPanel } from "./panel.js";

const PRUNE_EVERY = 500; // tab mở lâu: cứ 500 request dọn lại (giới hạn ngày / số lượng / dung lượng)

// Gọi ở document-start (@run-at): bọc fetch / XHR ngay, trước request đầu tiên của trang.
export function startRecorder({ title, colors } = {}) {
  hookFetch(window);
  hookXhr(window);
  hookEventSource(window);
  let added = 0;
  onRecord(() => { if (++added % PRUNE_EVERY === 0) prune().catch(() => {}); });
  const ui = () => { mountPanel({ title, colors }); prune().catch(() => {}); };
  if (document.body) ui();
  else document.addEventListener("DOMContentLoaded", ui, { once: true });
}
