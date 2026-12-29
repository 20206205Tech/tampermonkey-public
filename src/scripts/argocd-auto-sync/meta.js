// Header Tampermonkey. Yêu cầu (29/12): mở trang app ArgoCD có ?…&deploy=all → tự bấm SYNC (chọn mọi resource) → SYNCHRONIZE.
// Link có deploy=all do nút của gitlab-pipeline-mr-branch tạo (dev / stg). Không chạy với app prod.
export default {
  name: "ArgoCD Auto Sync",
  description: "Trang app ArgoCD có tham số deploy=all: tự bấm Sync (mọi resource) rồi Synchronize; không chạy với prod",
  version: "0.0.1",
  match: ["https://dev2.argocd.hdc-flowtech.com/applications/*", "https://deploy.musashino-rag.io.vn/applications/*"],
  icon: "https://www.google.com/s2/favicons?sz=64&domain=argo-cd.readthedocs.io",
  grant: ["none"],
};
