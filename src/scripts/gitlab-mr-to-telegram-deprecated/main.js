import { floatingButton } from "../../shared/floatingButton.js";

// Cài nhầm script đã ngừng dùng: không gửi Telegram, chỉ báo (góc trên phải, không đè nút pipeline ở góc dưới).
// Bấm vào thông báo để ẩn trong lần mở trang này.
const ID = "tm-gitlab-mr-to-telegram-deprecated";
const TEXT = "⚠️ Script \"GitLab MR & CI/CD to Telegram\" đã ngừng dùng: đã có RSS GitLab → Telegram. Hãy gỡ trong Tampermonkey (bấm để ẩn)";
const COLORS = { normal: "#FFE380", hover: "#F8E6A0", done: "#FFE380", text: "#1D2125" };

function main() {
  console.warn("[gitlab-mr-to-telegram]", TEXT);
  const btn = floatingButton({ id: ID, text: TEXT, colors: COLORS, onClick: (b) => b.remove() });
  Object.assign(btn.style, { top: "24px", bottom: "auto", maxWidth: "420px", whiteSpace: "normal", textAlign: "left" });
}

main();
