// Gọi GitLab REST API ngay trên gitlab.com: trình duyệt gửi kèm cookie đăng nhập (GET), không cần token.
async function get(path) {
  const res = await fetch(`/api/v4/${path}`, { credentials: "same-origin", headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`GitLab API ${res.status}: ${path}`);
  return res.json();
}

const projectPath = (project) => `projects/${encodeURIComponent(project)}`;

export const getPipeline = (project, id) => get(`${projectPath(project)}/pipelines/${id}`);
export const getMergeRequest = (project, iid) => get(`${projectPath(project)}/merge_requests/${iid}`);
