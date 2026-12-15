import { pipelineFromUrl } from "./pipelineFromUrl.js";
import { getBranchInfo } from "./getBranchInfo.js";
import { argoTarget } from "./argoTarget.js";
import { showButton, showError } from "./createFloatingButton.js";

let lastKey = "";

async function update() {
  const pipeline = pipelineFromUrl();
  // Đổi tab trong cùng MR (Overview / Changes / Pipelines) không gọi lại API
  const key = pipeline ? `${pipeline.kind}:${pipeline.project}:${pipeline.id}` : location.pathname;
  if (key === lastKey) return;
  lastKey = key;
  if (!pipeline) return;
  try {
    const info = await getBranchInfo(pipeline);
    showButton(info, argoTarget(pipeline.project, info));
  } catch (err) {
    showError("Không lấy được nhánh");
    console.warn("[gitlab-pipeline-mr-branch]", err);
  }
}

function main() {
  // GitLab chuyển trang không tải lại (SPA) → theo dõi DOM, đổi URL thì lấy lại nhánh
  new MutationObserver(() => update()).observe(document.body, { childList: true, subtree: true });
  update();
}

main();
