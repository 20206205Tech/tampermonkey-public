// Hằng số của chương trình GitLab Pipeline MR Branch.
export const BUTTON_ID = "tm-gitlab-pipeline-mr-branch-btn";
export const RESET_AFTER_MS = 2000;

// URL trang chi tiết pipeline: /<nhóm>/<project>/-/pipelines/<id>
export const PIPELINE_URL_RE = /^\/(.+?)\/-\/pipelines\/(\d+)(?:\/|$)/;
// URL trang merge request (kể cả tab Changes / Commits / Pipelines): /<nhóm>/<project>/-/merge_requests/<iid>[/…] (15/12)
export const MR_URL_RE = /^\/(.+?)\/-\/merge_requests\/(\d+)(?:\/|$)/;
// ref của pipeline chạy cho MR: refs/merge-requests/<iid>/head | /merge | /train
export const MR_REF_RE = /^refs\/merge-requests\/(\d+)\//;
// Dự phòng khi API lỗi: link MR / nhánh ở phần đầu trang pipeline (người dùng gửi selector, 09/12)
export const HEADER_LINK_SELECTOR = "#content-body header .gl-text-subtle a";

// Cùng kiểu nút Jira (shared/floatingButton.js), chỉ đổi màu theo GitLab
export const COLORS = { normal: "#FC6D26", hover: "#FCA326", done: "#4BCE97", error: "#DD2B0E", disabled: "#9FADBC", text: "#1D2125" };
// Tên nhánh dài: cắt bớt trên nút (đủ tên vẫn dùng khi mở URL / rê chuột)
export const MAX_LABEL = 32;
