import { startRecorder } from "../../shared/api-recorder/index.js";

// Màu cam ArgoCD để phân biệt với HDC (tím) / xspace (xanh lá)
startRecorder({
  title: "ArgoCD API Recorder",
  colors: { normal: "#EF7B4D", hover: "#F5A27F", done: "#4BCE97", error: "#DD2B0E", text: "#1D2125" },
});
