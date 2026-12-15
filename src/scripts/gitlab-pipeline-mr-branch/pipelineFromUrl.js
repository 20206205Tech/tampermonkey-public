import { PIPELINE_URL_RE, MR_URL_RE } from "./config.js";

// Trang đang mở → { kind: "pipeline" | "mr", project: "nhóm/project", id: "123" }; trang khác → null.
//  - trang pipeline: id = số pipeline;
//  - trang merge request (15/12, đỡ phải mở thêm CI/CD): id = iid của MR.
export function pipelineFromUrl(pathname = location.pathname) {
  const p = PIPELINE_URL_RE.exec(pathname);
  if (p) return { kind: "pipeline", project: p[1], id: p[2] };
  const m = MR_URL_RE.exec(pathname);
  return m ? { kind: "mr", project: m[1], id: m[2] } : null;
}
