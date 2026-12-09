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
};

// Nhánh → môi trường: mỗi repo có develop hoặc dev, staging, main.
export const ENV_BY_BRANCH = { develop: "dev", dev: "dev", staging: "stg", main: "prod" };
