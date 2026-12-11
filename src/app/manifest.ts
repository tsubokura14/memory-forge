import type { MetadataRoute } from "next";
import { readAppColors } from "@/server/app-colors";

// ホーム画面に追加するための情報（docs/specs/home-screen-app.md）。ログインしていなくても読める（src/proxy.ts）
export default function manifest(): MetadataRoute.Manifest {
  const colors = readAppColors();
  return {
    name: "memory-forge",
    short_name: "memory-forge",
    start_url: "/",
    scope: "/",
    display: "standalone",
    // 開いた直後の地と Android の下の帯の色。ここには色を1つしか書けず、選んだテーマはまだ読めないので、
    // ダークの地にする（アイコンの地とも同じ色）。ライトのときは帯が黒く見えるのを受け入れる
    background_color: colors.dark.bg,
    theme_color: colors.dark.bg,
    icons: [
      { src: "/icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icon/512",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
