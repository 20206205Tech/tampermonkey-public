// Header Tampermonkey. Yêu cầu (Telegram 09/12): nút lấy nhánh của merge request trên trang pipeline CI/CD GitLab,
// mọi project (https://gitlab.com/<nhóm>/<project>/-/pipelines/<id>). 15/12: cả trang merge request (…/-/merge_requests/<iid>).
export default {
  name: "GitLab Pipeline MR Branch",
  description: "Nút nổi trên trang pipeline và merge request GitLab: bấm mở ArgoCD (dev / stg / prod) của repo theo nhánh đích của MR",
  version: "0.0.11",
  match: ["https://gitlab.com/*/-/pipelines/*", "https://gitlab.com/*/-/merge_requests/*"],
  icon: "https://www.google.com/s2/favicons?sz=64&domain=gitlab.com",
  grant: ["none"],
};
