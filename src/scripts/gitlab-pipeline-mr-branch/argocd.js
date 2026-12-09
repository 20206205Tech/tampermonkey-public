// Trang ArgoCD (danh sách Pod) theo môi trường + repo (temp/a.md 09/12). Repo không có ở đây = không có app ArgoCD.
const DEV = "https://dev.argocd.hdc-flowtech.com/applications/argocd";
const DEPLOY = "https://deploy.musashino-rag.io.vn/applications/argocd";
const POD = "?resource=kind%3APod";

const apps = (base, map) => Object.fromEntries(Object.entries(map).map(([repo, app]) => [repo, `${base}/${app}${POD}`]));

export const ARGOCD = {
  dev: apps(DEV, {
    hb: "mrag-hyd-builder",
    superadminbe: "mrag-superadmin",
    superadminui: "mrag-superadmin-ui",
    adminbe: "mrag-be",
    adminui: "mrag-admin-ui",
    userbe: "mrag-be-user",
    userui: "mrag-user-ui-v2",
  }),
  stg: apps(DEPLOY, {
    hb: "mrag-hyd-builder-stg",
    superadminbe: "mrag-superadmin-stg",
    superadminui: "mrag-superadmin-ui-stg",
    adminbe: "mrag-be-stg",
    adminui: "mrag-admin-ui-stg",
    userbe: "mrag-be-user-stg",
    userui: "mrag-user-ui-v2-stg",
  }),
  // adminbe / adminui prod: đang comment trong danh sách gốc (chưa rõ tên app) → chưa có
  prod: apps(DEPLOY, {
    hb: "hybrid-builder-prod",
    superadminbe: "mrag-superadmin-prod",
    superadminui: "mrag-superadmin-ui-prod",
    userbe: "mrag-be-user-prod",
    userui: "mrag-user-ui-prod",
  }),
};
