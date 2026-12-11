import { readFile } from "node:fs/promises";
import type { NextConfig } from "next";
import { extractAppColors } from "./src/server/app-colors.ts";

// 設定を返す関数にして、ビルドのときに tokens.css から色を取り出して埋め込む
// （docs/design.md の「CSS の外で使う色も、トークンから取り出す」）
export default async function config(): Promise<NextConfig> {
  // next build・next dev は、リポジトリの直下で動かす
  const tokens = await readFile("src/styles/tokens.css", "utf8");
  return {
    cacheComponents: true,
    partialPrefetching: true,
    // next dev が AGENTS.md を作らないようにする。AI へのルールは CLAUDE.md にまとめている
    agentRules: false,
    // kinari-md は TypeScript のまま配られているので、アプリの Next.js でビルドする
    transpilePackages: ["kinari-md"],
    env: { APP_COLORS: JSON.stringify(extractAppColors(tokens)) },
    experimental: {
      // 取り込む問題のファイル（4MB まで）を、サーバーアクションで送るため。既定は 1MB。
      // 送るときの区切りの文字の分を足して 4.5MB にする。Vercel の関数が受け取れる上限（4.5MB）は超えない
      serverActions: { bodySizeLimit: "4.5mb" },
    },
  };
}
