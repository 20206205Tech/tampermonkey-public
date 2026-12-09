import { PIPELINE_URL_RE } from "./config.js";

// { project: "nhóm/project", id: "123" } từ URL trang pipeline; không phải trang pipeline → null.
export function pipelineFromUrl(pathname = location.pathname) {
  const m = PIPELINE_URL_RE.exec(pathname);
  return m ? { project: m[1], id: m[2] } : null;
}
