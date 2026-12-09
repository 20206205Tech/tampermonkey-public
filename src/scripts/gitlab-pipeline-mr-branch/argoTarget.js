import { REPOS, ENV_BY_BRANCH } from "./repos.js";
import { ARGOCD } from "./argocd.js";

// Trang ArgoCD cần mở cho pipeline:
//  - pipeline MR → nhánh ĐÍCH của MR (nơi code sẽ deploy: develop/dev → dev, staging → stg, main → prod);
//  - pipeline nhánh → chính nhánh đó.
// Trả { repo, env, deployBranch, url } — url rỗng khi repo / nhánh không có app ArgoCD (kèm reason).
export function argoTarget(project, info) {
  const repo = REPOS[project.toLowerCase()] || "";
  const deployBranch = info.source === "mr" ? info.target : info.branch;
  const env = ENV_BY_BRANCH[deployBranch] || "";
  let reason = "";
  if (!repo) reason = `project ${project} chưa có trong danh sách repo`;
  else if (!env) reason = `nhánh ${deployBranch} không deploy (chỉ develop/dev, staging, main)`;
  const url = (!reason && ARGOCD[env][repo]) || "";
  if (!reason && !url) reason = `${repo} chưa có ArgoCD ${env}`;
  return { repo, env, deployBranch, url, reason };
}
