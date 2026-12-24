import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";
import { FIXED_NOW } from "./e2e/fixtures";

// webServer で立ち上げるアプリを、test のデータベースにつなぐ。すでにある環境変数は Next.js が .env.local より先に使う。
// CI には .env.test がなく、接続先は環境変数で渡す
if (existsSync(".env.test")) {
  process.loadEnvFile(".env.test");
}

// Playwright 公式の Docker イメージの中で動かす（docs/design.md の「画面の画像を撮る・比べる仕組み」）
export default defineConfig({
  testDir: "./e2e",
  // データベースを空にしてテスト用のユーザーを作り、ログインした状態を保存する
  globalSetup: "./e2e/global-setup.ts",
  // CI では、失敗したときに基準・今回・差分の画像を開けるように、HTML のレポートも作る
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  // 基準の画像は、OS 名を入れずに docs/specs/screens/<画面>-<状態>.png に置く
  snapshotPathTemplate: "docs/specs/screens/{arg}{ext}",
  // docs/design.md の「画面の画像を撮る・比べる仕組み」
  workers: 1,
  // 1点ごとの色の違いを、どこまで同じとみなすか。既定の 0.2 では、小さな部品の色だけの違い（warning-soft の地や muted と warning の文字など）を見逃す。
  // 0 にすると、角の丸い枠の縁の描き方のゆれ（色の値で1。0.004 以下）で失敗する。
  // 前提（崩れたら見直す）：トークンの色どうしは、いちばん近い組（ライトの danger-soft と warning-soft）でも 0.0119 離れている。もっと近い色を足したら、その違いは見つけられない
  expect: { toHaveScreenshot: { threshold: 0.01 } },
  use: {
    baseURL: "http://localhost:3000",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // docs/design.md の「画面の画像を撮る・比べる仕組み」の「CPU による描き方の違い」
        launchOptions: { args: ["--disable-skia-runtime-opts"] },
      },
    },
  ],
  webServer: {
    command: "npm run build && npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: false,
    timeout: 300_000,
    // サーバーの「今」（src/server/clock.ts）を、ブラウザの日時と同じにする
    env: { FIXED_NOW },
  },
});
