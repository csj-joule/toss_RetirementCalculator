import { defineConfig } from "@apps-in-toss/web-framework/config";

export default defineConfig({
  appName: "retirement-calculator",
  brand: {
    displayName: "월급 실수령액 계산기", // 화면에 노출될 앱의 한글 이름으로 바꿔주세요.
    primaryColor: "#3182F6", // 토스 브랜드 블루. 화면에 노출될 앱의 기본 색상.
    icon: "", // TODO: 앱인토스 콘솔에 업로드한 아이콘 이미지 URL로 교체하세요.
  },
  web: {
    host: "localhost",
    port: 5173,
    commands: {
      dev: "vite dev",
      build: "vite build",
    },
  },
  permissions: [],
  outdir: "dist",
});
