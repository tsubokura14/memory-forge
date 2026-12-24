import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { tokenColor } from "@/server/app-colors";

// 紙の上の文字の明るさの差（WCAG のコントラスト比）を、トークンの値から計算する。
// 絵の上の文字は、描いた絵の色から計算するので、画面のテストで確かめる

const css = readFileSync("src/styles/tokens.css", "utf8");

// 地の色ごとの、その上に置く文字の色
const TEXT_ON: Record<string, string[]> = {
  bg: ["text", "muted", "accent", "success", "danger", "warning", "info"],
  surface: ["text", "muted", "success", "danger", "warning"],
  "accent-soft": ["text", "muted", "warning"],
  // muted はダークで足りないので、pick の上の文字には使わない
  pick: ["text"],
  accent: ["on-accent"],
  // 削除のボタンと、選択肢の選んだ記号
  danger: ["on-accent"],
  success: ["on-accent"],
  text: ["bg"],
  "success-soft": ["text", "muted", "success"],
  "danger-soft": ["text", "danger"],
  "warning-soft": ["text", "muted", "warning"],
  "code-bg": [
    "code-text",
    "code-line",
    "code-keyword",
    "code-string",
    "code-comment",
  ],
};

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe.each(["light", "dark"] as const)("%s", (theme) => {
  test.each(
    Object.entries(TEXT_ON).flatMap(([ground, texts]) =>
      texts.map((text) => [text, ground]),
    ),
  )("%s の文字は、%s の地の上で 4.5:1 以上", (text, ground) => {
    const ratio = contrast(
      tokenColor(css, theme, text),
      tokenColor(css, theme, ground),
    );
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
});
