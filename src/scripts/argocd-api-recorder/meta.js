// Ghi lại request API của ArgoCD (dev2 / dev cũ + deploy: stg / prod) nhiều ngày, export JSON (12/12). Chỉ ĐỌC những gì trình duyệt
// đã gọi, không gửi request mới. Luồng watch (/api/v1/stream/…, SSE) chỉ ghi dòng mở luồng. Code chung: src/shared/api-recorder/.
export default {
  name: "ArgoCD API Recorder",
  description: "Ghi lại request API (GET / POST…) của ArgoCD dev / deploy nhiều ngày, export JSON để phân tích",
  version: "0.0.2",
  match: ["https://dev2.argocd.hdc-flowtech.com/*", "https://dev.argocd.hdc-flowtech.com/*", "https://deploy.musashino-rag.io.vn/*"],
  icon: "https://www.google.com/s2/favicons?sz=64&domain=argo-cd.readthedocs.io",
  grant: ["none"],
  "run-at": "document-start",
};
