// Mỗi thư mục src/scripts/<tên>/ (main.js + meta.js) → dist/<tên>.user.js (iife, banner = header Tampermonkey).
// Thêm chương trình mới: tạo src/scripts/<tên>/{main.js,meta.js}, không cần sửa file này.
// Chỉ build vài chương trình: SCRIPTS=1,3 npm run build
import { readdirSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import path from "node:path";

const REPO = "https://github.com/20206205Tech/tampermonkey-public";
const RAW = `${REPO}/raw/build/dist`; // nhánh build do GitHub Actions đẩy (build.yml)
const DEFAULTS = { namespace: "VuVanNghia", author: "VuVanNghia", version: "0.0.1", grant: ["none"] };
const ORDER = ["name", "namespace", "version", "description", "author", "homepageURL", "updateURL", "downloadURL",
  "match", "include", "exclude", "icon", "require", "resource", "connect", "grant", "run-at", "noframes"];

const root = path.resolve("src/scripts");
const only = (process.env.SCRIPTS || "").split(",").map((s) => s.trim()).filter(Boolean);
const names = readdirSync(root, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(path.join(root, d.name, "main.js")))
  .map((d) => d.name)
  .filter((n) => !only.length || only.includes(n))
  .sort();
if (!names.length) throw new Error("Không có chương trình nào trong src/scripts/<tên>/main.js");

function header(name, meta) {
  const m = { ...DEFAULTS, homepageURL: REPO, updateURL: `${RAW}/${name}.user.js`, downloadURL: `${RAW}/${name}.user.js`, ...meta };
  if (!m.name) throw new Error(`src/scripts/${name}/meta.js thiếu name`);
  const keys = [...ORDER.filter((k) => k in m), ...Object.keys(m).filter((k) => !ORDER.includes(k))];
  const lines = keys.flatMap((k) => [].concat(m[k]).map((v) => (v === true ? `// @${k}` : `// @${k.padEnd(12)} ${v}`)));
  return ["// ==UserScript==", ...lines, "// ==/UserScript==", ""].join("\n");
}

export default await Promise.all(
  names.map(async (name) => {
    const metaFile = path.join(root, name, "meta.js");
    const meta = existsSync(metaFile) ? (await import(pathToFileURL(metaFile).href)).default : {};
    return {
      input: path.join(root, name, "main.js"),
      output: { file: `dist/${name}.user.js`, format: "iife", banner: header(name, meta) },
    };
  }),
);
