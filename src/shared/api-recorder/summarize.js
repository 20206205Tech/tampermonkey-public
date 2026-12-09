// Gom request theo endpoint (method + đường dẫn, số / uuid / chuỗi hex dài thay bằng :id) để thấy hệ thống có những API
// nào, gọi bao nhiêu lần, từ trang nào, mã trạng thái, các tham số query / khoá JSON thường gặp.
const ID_SEG = /^(\d+|[0-9a-f]{8}-[0-9a-f-]{27,}|[0-9a-f]{16,})$/i;

export function endpointOf(rawUrl) {
  try {
    const u = new URL(rawUrl, location.href);
    const path = u.pathname.split("/").map((s) => (ID_SEG.test(s) ? ":id" : s)).join("/");
    return { host: u.host, path, query: [...new Set(u.searchParams.keys())] };
  } catch {
    return { host: "", path: String(rawUrl), query: [] };
  }
}

const jsonKeys = (text) => {
  try {
    const v = JSON.parse(text);
    const o = Array.isArray(v) ? v[0] : v;
    return o && typeof o === "object" ? Object.keys(o) : [];
  } catch {
    return [];
  }
};

export function summarize(records) {
  const map = new Map();
  for (const r of records) {
    const e = endpointOf(r.url);
    const key = `${r.method} ${e.host}${e.path}`;
    let s = map.get(key);
    if (!s) {
      s = { endpoint: key, method: r.method, host: e.host, path: e.path, count: 0, first: r.ts, last: r.ts,
        status: {}, pages: {}, query: new Set(), reqKeys: new Set(), resKeys: new Set(), msTotal: 0, days: new Set() };
      map.set(key, s);
    }
    s.count++;
    s.first = r.ts < s.first ? r.ts : s.first;
    s.last = r.ts > s.last ? r.ts : s.last;
    s.status[r.status] = (s.status[r.status] || 0) + 1;
    s.pages[r.page] = (s.pages[r.page] || 0) + 1;
    e.query.forEach((q) => s.query.add(q));
    jsonKeys(r.reqBody).forEach((k) => s.reqKeys.add(k));
    jsonKeys(r.resBody).forEach((k) => s.resKeys.add(k));
    s.msTotal += r.ms || 0;
    s.days.add(String(r.ts).slice(0, 10));
  }
  return [...map.values()]
    .map(({ msTotal, query, reqKeys, resKeys, days, ...s }) => ({
      ...s, avgMs: Math.round(msTotal / s.count), days: days.size,
      query: [...query], reqKeys: [...reqKeys], resKeys: [...resKeys],
    }))
    .sort((a, b) => b.count - a.count);
}
