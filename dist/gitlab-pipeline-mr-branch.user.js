// ==UserScript==
// @name         GitLab Pipeline MR Branch
// @namespace    VuVanNghia
// @version      0.0.11
// @description  Nút nổi trên trang pipeline và merge request GitLab: bấm mở ArgoCD (dev / stg / prod) của repo theo nhánh đích của MR
// @author       VuVanNghia
// @homepageURL  https://github.com/20206205Tech/tampermonkey-public
// @updateURL    https://github.com/20206205Tech/tampermonkey-public/raw/build/dist/gitlab-pipeline-mr-branch.user.js
// @downloadURL  https://github.com/20206205Tech/tampermonkey-public/raw/build/dist/gitlab-pipeline-mr-branch.user.js
// @match        https://gitlab.com/*/-/pipelines/*
// @match        https://gitlab.com/*/-/merge_requests/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=gitlab.com
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  // Hằng số của chương trình GitLab Pipeline MR Branch.
  const BUTTON_ID = "tm-gitlab-pipeline-mr-branch-btn";
  const RESET_AFTER_MS = 2000;

  // URL trang chi tiết pipeline: /<nhóm>/<project>/-/pipelines/<id>
  const PIPELINE_URL_RE = /^\/(.+?)\/-\/pipelines\/(\d+)(?:\/|$)/;
  // URL trang merge request (kể cả tab Changes / Commits / Pipelines): /<nhóm>/<project>/-/merge_requests/<iid>[/…] (15/12)
  const MR_URL_RE = /^\/(.+?)\/-\/merge_requests\/(\d+)(?:\/|$)/;
  // ref của pipeline chạy cho MR: refs/merge-requests/<iid>/head | /merge | /train
  const MR_REF_RE = /^refs\/merge-requests\/(\d+)\//;
  // Dự phòng khi API lỗi: link MR / nhánh ở phần đầu trang pipeline (người dùng gửi selector, 09/12)
  const HEADER_LINK_SELECTOR = "#content-body header .gl-text-subtle a";

  // Cùng kiểu nút Jira (shared/floatingButton.js), chỉ đổi màu theo GitLab
  const COLORS = { normal: "#FC6D26", hover: "#FCA326", done: "#4BCE97", error: "#DD2B0E", disabled: "#9FADBC", text: "#1D2125" };
  // Tên nhánh dài: cắt bớt trên nút (đủ tên vẫn dùng khi mở URL / rê chuột)
  const MAX_LABEL = 32;

  // Trang đang mở → { kind: "pipeline" | "mr", project: "nhóm/project", id: "123" }; trang khác → null.
  //  - trang pipeline: id = số pipeline;
  //  - trang merge request (15/12, đỡ phải mở thêm CI/CD): id = iid của MR.
  function pipelineFromUrl(pathname = location.pathname) {
    const p = PIPELINE_URL_RE.exec(pathname);
    if (p) return { kind: "pipeline", project: p[1], id: p[2] };
    const m = MR_URL_RE.exec(pathname);
    return m ? { kind: "mr", project: m[1], id: m[2] } : null;
  }

  // Gọi GitLab REST API ngay trên gitlab.com: trình duyệt gửi kèm cookie đăng nhập (GET), không cần token.
  async function get(path) {
    const res = await fetch(`/api/v4/${path}`, { credentials: "same-origin", headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`GitLab API ${res.status}: ${path}`);
    return res.json();
  }

  const projectPath = (project) => `projects/${encodeURIComponent(project)}`;

  const getPipeline = (project, id) => get(`${projectPath(project)}/pipelines/${id}`);
  const getMergeRequest = (project, iid) => get(`${projectPath(project)}/merge_requests/${iid}`);

  // Nhánh của pipeline:
  //  - pipeline MR (ref refs/merge-requests/<iid>/…) → nhánh nguồn của MR (+ nhánh đích, số MR);
  //  - pipeline nhánh thường / tag → chính ref đó (không có MR); tag: true khi chạy cho tag (vd 1.0.2).
  // API lỗi → đọc chữ link ở đầu trang (dự phòng).
  // Trang merge request: lấy thẳng MR theo iid trong URL (nhánh đích quyết định môi trường ArgoCD).
  const fromMr = (mr) => ({ branch: mr.source_branch, target: mr.target_branch, iid: mr.iid, url: mr.web_url, source: "mr" });

  async function getBranchInfo({ kind = "pipeline", project, id }) {
    if (kind === "mr") return fromMr(await getMergeRequest(project, id));
    try {
      const pipeline = await getPipeline(project, id);
      const m = MR_REF_RE.exec(pipeline.ref || "");
      if (!m) return { branch: pipeline.ref, tag: pipeline.tag === true, source: "pipeline" };
      return fromMr(await getMergeRequest(project, m[1]));
    } catch (err) {
      const link = document.querySelector(HEADER_LINK_SELECTOR);
      const text = link && link.textContent.trim();
      if (text) return { branch: text, source: "header", error: String(err) };
      throw err;
    }
  }

  // Project GitLab → tên repo (theo danh sách git clone, temp/a.md 09/12). So khớp không phân biệt hoa thường.
  const REPOS = {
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
  function envOf(ref, isTag = false) {
    if (isTag) return PROD_TAG_RE.test(ref) ? "prod" : "";
    return ENV_BY_BRANCH[ref] || (RELEASE_RE.test(ref) ? "prod" : "");
  }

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
  const NO_ARGO = {
    widgetui: "widgetui không dùng ArgoCD: CI chạy gcloud builds submit, đẩy bản build lên CDN bucket (xem job deploy_* của pipeline)",
    mragmigration: "mragmigration không dùng ArgoCD: dbmate chạy ngay trong pipeline (stg / prod), dev chạy SQL tay",
  };

  const ARGOCD = {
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

  // Trang ArgoCD cần mở cho pipeline:
  //  - pipeline MR → nhánh ĐÍCH của MR (nơi code sẽ deploy: develop/dev → dev, staging → stg, main → prod);
  //  - pipeline nhánh → chính nhánh đó; nhánh release/* và tag x.y.z → prod.
  // Trả { repo, env, deployBranch, url } — url rỗng khi repo / nhánh không có app ArgoCD (kèm reason).
  function argoTarget(project, info) {
    const repo = REPOS[project.toLowerCase()] || "";
    const deployBranch = info.source === "mr" ? info.target : info.branch;
    const env = envOf(deployBranch, info.tag);
    let reason = "";
    if (!repo) reason = `project ${project} chưa có trong danh sách repo`;
    else if (!env) reason = `${info.tag ? "tag" : "nhánh"} ${deployBranch} không deploy (chỉ develop/dev, staging, main, release/*, tag x.y.z)`;
    const url = (!reason && ARGOCD[env][repo]) || "";
    if (!reason && !url) reason = NO_ARGO[repo] || `${repo} chưa có ArgoCD ${env}`;
    return { repo, env, deployBranch, url, reason };
  }

  // Dùng chung: nút nổi góc dưới bên phải, cùng một kiểu cho mọi chương trình (lấy theo nút Jira, 09/12).
  // colors: { normal, hover, done, error, text } — mỗi chương trình chỉ đổi màu.
  const BASE_STYLE = {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    zIndex: "99999",
    border: "none",
    borderRadius: "8px",
    padding: "10px 16px",
    fontWeight: "600",
    fontSize: "14px",
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.4)",
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    transition: "all 0.2s ease",
  };

  // Tạo nút (nếu chưa có) với id; gọi lại thì trả nút cũ. onClick(btn) khi bấm.
  function floatingButton({ id, text, colors, onClick }) {
    let btn = document.getElementById(id);
    if (btn) return btn;
    btn = document.createElement("button");
    btn.id = id;
    btn.type = "button";
    btn.textContent = text;
    Object.assign(btn.style, BASE_STYLE, { backgroundColor: colors.normal, color: colors.text });
    btn.addEventListener("mouseenter", () => {
      if (btn.dataset.state === "flash" || btn.dataset.state === "error") return;
      btn.style.backgroundColor = colors.hover;
      btn.style.transform = "translateY(-2px)";
    });
    btn.addEventListener("mouseleave", () => {
      if (btn.dataset.state === "flash" || btn.dataset.state === "error") return;
      btn.style.backgroundColor = colors.normal;
      btn.style.transform = "translateY(0)";
    });
    btn.addEventListener("click", () => onClick(btn));
    document.body.appendChild(btn);
    return btn;
  }

  // Báo kết quả tạm (vd "✅ Đã copy") rồi trở lại chữ / màu cũ sau ms.
  function flash(btn, text, colors, ms = 2000) {
    const back = btn.dataset.label || btn.textContent;
    btn.dataset.label = back;
    btn.dataset.state = "flash";
    btn.textContent = text;
    btn.style.backgroundColor = colors.done;
    clearTimeout(Number(btn.dataset.timer));
    btn.dataset.timer = String(setTimeout(() => {
      btn.dataset.state = "";
      btn.textContent = btn.dataset.label;
      btn.style.backgroundColor = colors.normal;
    }, ms));
  }

  const cut = (s) => (s.length > MAX_LABEL ? `${s.slice(0, MAX_LABEL - 1)}…` : s);

  function onClick(btn) {
    if (!btn.dataset.url) return;
    window.open(btn.dataset.url, "_blank", "noopener");
    flash(btn, "↗️ Đã mở ArgoCD", COLORS, RESET_AFTER_MS);
  }

  const button = () => floatingButton({ id: BUTTON_ID, text: "", colors: COLORS, onClick });

  // Nút nổi góc dưới bên phải (cùng kiểu nút Jira): "🚀 userbe · stg", bấm mở trang ArgoCD.
  // Không có app ArgoCD → nút xám, ghi lý do khi rê chuột.
  function showButton(info, argo) {
    const btn = button();
    btn.dataset.state = argo.url ? "" : "error";
    btn.dataset.url = argo.url;
    btn.dataset.label = argo.url ? `🚀 ${argo.repo} · ${argo.env}${info.tag ? ` · ${cut(info.branch)}` : ""}` : `🌿 ${cut(info.branch)}`;
    btn.textContent = btn.dataset.label;
    btn.style.backgroundColor = argo.url ? COLORS.normal : COLORS.disabled;
    btn.style.cursor = argo.url ? "pointer" : "default";
    const mr = info.source === "mr" ? `!${info.iid}: ${info.branch} → ${info.target}\n${info.url}\n` : `${info.tag ? "Tag" : "Nhánh"}: ${info.branch}\n`;
    btn.title = mr + (argo.url ? `Bấm để mở ArgoCD ${argo.env}:\n${argo.url}` : `Không mở ArgoCD: ${argo.reason}`);
    return btn;
  }

  function showError(message) {
    const btn = button();
    btn.dataset.state = "error";
    btn.dataset.url = "";
    btn.textContent = `⚠️ ${message}`;
    btn.style.backgroundColor = COLORS.error;
  }

  let lastKey = "";

  async function update() {
    const pipeline = pipelineFromUrl();
    // Đổi tab trong cùng MR (Overview / Changes / Pipelines) không gọi lại API
    const key = pipeline ? `${pipeline.kind}:${pipeline.project}:${pipeline.id}` : location.pathname;
    if (key === lastKey) return;
    lastKey = key;
    if (!pipeline) return;
    try {
      const info = await getBranchInfo(pipeline);
      showButton(info, argoTarget(pipeline.project, info));
    } catch (err) {
      showError("Không lấy được nhánh");
      console.warn("[gitlab-pipeline-mr-branch]", err);
    }
  }

  function main() {
    // GitLab chuyển trang không tải lại (SPA) → theo dõi DOM, đổi URL thì lấy lại nhánh
    new MutationObserver(() => update()).observe(document.body, { childList: true, subtree: true });
    update();
  }

  main();

})();
