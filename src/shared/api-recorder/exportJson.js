import { all } from "./store.js";
import { summarize } from "./summarize.js";

const stamp = () => new Date().toISOString().replace(/[-:]/g, "").replace("T", "").slice(0, 14);

function download(name, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

// File JSON: { exportedAt, host, total, from, to, endpoints (tóm tắt), records (từng request) }.
export async function exportJson() {
  const records = await all();
  const data = {
    exportedAt: new Date().toISOString(),
    host: location.host,
    total: records.length,
    from: records[0] ? records[0].ts : null,
    to: records.length ? records[records.length - 1].ts : null,
    endpoints: summarize(records),
    records,
  };
  download(`hdc-api-${location.host}_${stamp()}.json`, JSON.stringify(data, null, 2));
  return records.length;
}
