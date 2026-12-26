import { BADGE_ID, COLORS, DIFFS_URL_RE, MAX_NAMES, POLL_MS, RETRY_MS } from "./config.js";
import { getFiles, viewedIds } from "./viewed.js";
import { floatingButton } from "../../shared/floatingButton.js";

let mrPath = "";
let files = null; // null: chưa tải được
let retryAt = 0;

async function load(path) {
  retryAt = Date.now() + RETRY_MS;
  try {
    const list = await getFiles(path);
    if (path === mrPath) files = list; // đã chuyển sang MR khác thì bỏ
  } catch (err) {
    console.warn("[gitlab-mr-viewed-count]", err);
  }
  render();
}

function render() {
  const old = document.getElementById(BADGE_ID);
  if (!mrPath || !files?.length) return old?.remove();
  const ids = viewedIds(mrPath);
  const left = files.filter((f) => !ids.has(f.id));
  const badge = floatingButton({ id: BADGE_ID, text: "", colors: COLORS, onClick: () => {} });
  const label = `👁 ${files.length - left.length} / ${files.length} file đã xem`;
  if (badge.textContent === label) return undefined;
  badge.textContent = label;
  // Nằm trên nút ArgoCD của gitlab-pipeline-mr-branch. state "error": tắt hiệu ứng rê chuột của nút dùng chung
  Object.assign(badge.style, { bottom: "72px", cursor: "default", backgroundColor: left.length ? COLORS.normal : COLORS.done });
  badge.dataset.state = "error";
  const more = left.length > MAX_NAMES ? `\n… và ${left.length - MAX_NAMES} file nữa` : "";
  badge.title = left.length ? `Chưa xem:\n${left.slice(0, MAX_NAMES).map((f) => f.path).join("\n")}${more}` : "Đã xem hết";
  return undefined;
}

function tick() {
  // GitLab đổi tab không tải lại trang, nên kiểm tra URL theo nhịp
  const path = location.pathname.match(DIFFS_URL_RE)?.[1] || "";
  if (path !== mrPath) {
    mrPath = path;
    files = null;
    retryAt = 0;
  }
  if (mrPath && !files && Date.now() >= retryAt) load(mrPath);
  render();
}

setInterval(tick, POLL_MS);
tick();
