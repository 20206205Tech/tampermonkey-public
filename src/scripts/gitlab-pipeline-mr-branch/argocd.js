// Trang ArgoCD (danh sách Pod) theo môi trường + repo: chép nguyên URL từ temp/b.md (09/12).
// Vài app không có đoạn /argocd/ trong URL (be-prod, admin-prod, mrag-media-agent-stg/prod): giữ đúng như danh sách gốc.
// Repo không có ở đây (widgetbe, widgetui, mragmigration, mragwebsite) = không có app ArgoCD.
// payment-service (chart billing-service): chưa biết tên app ArgoCD, thêm khi có URL.
// 15/12: ArgoCD dev chuyển sang dev2 (tên app giữ như dev cũ, chưa đối chiếu được vì cần đăng nhập).
const DEV = "https://dev2.argocd.hdc-flowtech.com/applications";
const DEPLOY = "https://deploy.musashino-rag.io.vn/applications";
const POD = "?resource=kind%3APod";
// 29/12: dev / stg thêm &deploy=all → script argocd-auto-sync tự bấm Sync (mọi resource) khi mở; prod không thêm.
const SYNC = "&deploy=all";

const apps = (base, map, extra = "") =>
  Object.fromEntries(Object.entries(map).map(([repo, app]) => [repo, `${base}/${app}${POD}${extra}`]));
// Repo → chart mragargo (chưa biết tên app): danh sách app lọc theo chart
const SEARCH = { widgetbe: "mrag-widget", mragwebsite: "landing-page", "payment-service": "billing-service" };
const search = (base) => Object.fromEntries(Object.entries(SEARCH).map(([repo, q]) => [repo, `${base}?search=${q}`]));

// Repo không deploy qua ArgoCD: lý do hiện khi rê chuột lên nút xám
export const NO_ARGO = {
  widgetui: "widgetui không dùng ArgoCD: CI chạy gcloud builds submit, đẩy bản build lên CDN bucket (xem job deploy_* của pipeline)",
  mragmigration: "mragmigration không dùng ArgoCD: dbmate chạy ngay trong pipeline (stg / prod), dev chạy SQL tay",
};

export const ARGOCD = {
  dev: {
    ...search(DEV),
    ...apps(DEV, {
      hb: "argocd/mrag-hyd-builder",
      superadminbe: "argocd/mrag-superadmin",
      superadminui: "argocd/mrag-superadmin-ui",
      adminbe: "argocd/mrag-be",
      adminui: "argocd/mrag-admin-ui",
      userbe: "argocd/mrag-be-user",
      userui: "argocd/mrag-user-ui-v2",
      musamediaagent: "argocd/mrag-media-agent",
  }, SYNC),
  },
  stg: {
    ...search(DEPLOY),
    ...apps(DEPLOY, {
      hb: "argocd/mrag-hyd-builder-stg",
      superadminbe: "argocd/mrag-superadmin-stg",
      superadminui: "argocd/mrag-superadmin-ui-stg",
      adminbe: "argocd/mrag-be-stg",
      adminui: "argocd/mrag-admin-ui-stg",
      userbe: "argocd/mrag-be-user-stg",
      userui: "argocd/mrag-user-ui-v2-stg",
      musamediaagent: "mrag-media-agent-stg",
  }, SYNC),
  },
  prod: {
    ...search(DEPLOY),
    ...apps(DEPLOY, {
      hb: "argocd/hybrid-builder-prod",
      superadminbe: "argocd/mrag-superadmin-prod",
      superadminui: "argocd/mrag-superadmin-ui-prod",
      adminbe: "be-prod",
      adminui: "admin-prod",
      userbe: "argocd/mrag-be-user-prod",
      userui: "argocd/mrag-user-ui-prod",
      musamediaagent: "mrag-media-agent-prod",
  }),
  },
};
