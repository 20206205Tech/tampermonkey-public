// Dùng chung: nút nổi góc dưới bên phải, cùng một kiểu cho mọi chương trình (lấy theo nút Jira, 09/12).
// colors: { normal, hover, done, error, text } — mỗi chương trình chỉ đổi màu.
export const BASE_STYLE = {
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
export function floatingButton({ id, text, colors, onClick }) {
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
export function flash(btn, text, colors, ms = 2000) {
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
