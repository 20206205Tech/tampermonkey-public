// Hằng số của chương trình GitLab Pipeline MR Branch.
export const BUTTON_ID = "tm-gitlab-pipeline-mr-branch-btn";
export const RESET_AFTER_MS = 2000;

// URL trang chi tiết pipeline: /<nhóm>/<project>/-/pipelines/<id>
export const PIPELINE_URL_RE = /^\/(.+?)\/-\/pipelines\/(\d+)(?:\/|$)/;
// ref của pipeline chạy cho MR: refs/merge-requests/<iid>/head | /merge | /train
export const MR_REF_RE = /^refs\/merge-requests\/(\d+)\//;
// Dự phòng khi API lỗi: link MR / nhánh ở phần đầu trang pipeline (người dùng gửi selector, 09/12)
export const HEADER_LINK_SELECTOR = "#content-body header .gl-text-subtle a";

export const COLORS = { normal: "#FC6D26", hover: "#E24329", done: "#2DA160", error: "#DD2B0E", text: "#FFFFFF" };

export const BUTTON_STYLE = {
  position: "fixed",
  bottom: "24px",
  right: "24px",
  zIndex: "99999",
  maxWidth: "60vw",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  backgroundColor: COLORS.normal,
  color: COLORS.text,
  border: "none",
  borderRadius: "8px",
  padding: "10px 16px",
  fontWeight: "600",
  fontSize: "14px",
  cursor: "pointer",
  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.4)",
  transition: "all 0.2s ease",
};
