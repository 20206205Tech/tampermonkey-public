import { REPOS, envOf } from "./repos.js";
import { ARGOCD, NO_ARGO } from "./argocd.js";

// Trang ArgoCD cần mở cho pipeline:
//  - pipeline MR → nhánh ĐÍCH của MR (nơi code sẽ deploy: develop/dev → dev, staging → stg, main → prod);
//  - pipeline nhánh → chính nhánh đó; nhánh release/* và tag x.y.z → prod.
// Trả { repo, env, deployBranch, url } — url rỗng khi repo / nhánh không có app ArgoCD (kèm reason).
export function argoTarget(project, info) {
  const repo = REPOS[project.toLowerCase()] || "";
  const deployBranch = info.source === "mr" ? info.target : info.branch;
  const env = envOf(deployBranch, info.tag);
  let reason = "";
  if (!repo) reason = `project ${project} chưa có trong danh sách repo`;
  else if (!env) reason = `${info.tag ? "tag" : "nhánh"} ${deployBranch} không deploy (chỉ develop/dev, staging, main, release/*, tag x.y.z)`;
  const url = (!reason && ARGOCD[env][repo]) || "";
  if (!reason && !url) reason = NO_ARGO[repo] || `${repo} chưa có ArgoCD ${env}`;
  return { repo, env, deployBranch, url, reason };
}
