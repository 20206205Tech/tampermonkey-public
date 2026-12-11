import { MR_REF_RE, HEADER_LINK_SELECTOR } from "./config.js";
import { getPipeline, getMergeRequest } from "./gitlabApi.js";

// Nhánh của pipeline:
//  - pipeline MR (ref refs/merge-requests/<iid>/…) → nhánh nguồn của MR (+ nhánh đích, số MR);
//  - pipeline nhánh thường / tag → chính ref đó (không có MR); tag: true khi chạy cho tag (vd 1.0.2).
// API lỗi → đọc chữ link ở đầu trang (dự phòng).
export async function getBranchInfo({ project, id }) {
  try {
    const pipeline = await getPipeline(project, id);
    const m = MR_REF_RE.exec(pipeline.ref || "");
    if (!m) return { branch: pipeline.ref, tag: pipeline.tag === true, source: "pipeline" };
    const mr = await getMergeRequest(project, m[1]);
    return { branch: mr.source_branch, target: mr.target_branch, iid: mr.iid, url: mr.web_url, source: "mr" };
  } catch (err) {
    const link = document.querySelector(HEADER_LINK_SELECTOR);
    const text = link && link.textContent.trim();
    if (text) return { branch: text, source: "header", error: String(err) };
    throw err;
  }
}
