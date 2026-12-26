// GitLab lưu file đã tích ở localStorage "code-review-<đường dẫn MR>" = [code_review_id, …]
// (app/assets/javascripts/diffs/stores/code_review.js). File đổi nội dung thì code_review_id đổi, nên tích cũ tự mất.
export function viewedIds(mrPath) {
  try {
    return new Set(JSON.parse(localStorage.getItem(`code-review-${mrPath}`)) || []);
  } catch {
    return new Set();
  }
}

// Mọi file của MR, kể cả file GitLab chưa tải ra màn hình
export async function getFiles(mrPath) {
  const res = await fetch(`${mrPath}/diffs_metadata.json`, { credentials: "same-origin", headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`GitLab ${res.status}`);
  const { diff_files: files = [] } = await res.json();
  return files.map((f) => ({ id: f.code_review_id, path: f.new_path || f.old_path }));
}
