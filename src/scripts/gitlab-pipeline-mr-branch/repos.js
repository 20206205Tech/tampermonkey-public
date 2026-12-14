// Project GitLab → tên repo (theo danh sách git clone, temp/a.md 09/12). So khớp không phân biệt hoa thường.
export const REPOS = {
  "vunm071/superadmin-mrag-be": "superadminbe",
  "hoangnv04/mrag-superadmin-ui": "superadminui",
  "hung6138/musashino-rag-backend": "adminbe",
  "hung6138/mrag-admin-ui": "adminui",
  "vunm071/mrag-user-be": "userbe",
  "hoangnv04/mrag-user-ui": "userui",
  "hieuda/mrag-widget": "widgetbe",
  "hoangnv04/mrag-widget-ui": "widgetui",
  "hung6138/retrieval_system": "hb",
  "vunm071/mrag-migration": "mragmigration",
  "hieuda/mrag-website": "mragwebsite",
  "vunm071/musamediaagent": "musamediaagent",
  "vunm071/payment-service": "payment-service", // credit gRPC / HTTP, chart mragargo billing-service (14/12)
};

// Nhánh → môi trường: mỗi repo có develop hoặc dev, staging, main.
const ENV_BY_BRANCH = { develop: "dev", dev: "dev", staging: "stg", main: "prod" };
// Nhánh release (release/11-12-2026…) gom code cho prod; tag x.y.z là thứ CI dùng để deploy prod (.gitlab-ci.yml:
// rules `$CI_COMMIT_TAG =~ /^\d+\.\d+\.\d+$/` ở mọi repo, 11/12).
const RELEASE_RE = /^release\//;
const PROD_TAG_RE = /^\d+\.\d+\.\d+$/;

// ref + có phải tag → "dev" | "stg" | "prod" | "" (không deploy).
export function envOf(ref, isTag = false) {
  if (isTag) return PROD_TAG_RE.test(ref) ? "prod" : "";
  return ENV_BY_BRANCH[ref] || (RELEASE_RE.test(ref) ? "prod" : "");
}
