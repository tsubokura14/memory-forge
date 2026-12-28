import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { sceneThemes } from "@/components/scene-theme";
import { tokenColor } from "@/server/app-colors";

// 紙の上の文字の明るさの差（WCAG のコントラスト比）を、トークンの値から計算する。
// 絵の上の文字は、描いた絵の色から計算するので、画面のテストで確かめる

const css = readFileSync("src/styles/tokens.css", "utf8");

// 地の色ごとの、その上に置く文字の色
const TEXT_ON: Record<string, string[]> = {
  bg: ["text", "muted", "accent", "success", "danger", "warning", "info"],
  surface: ["text", "muted", "accent", "success", "danger", "warning"],
  "accent-soft": ["text", "muted", "warning"],
  // muted はダークで足りないので、pick の上の文字には使わない
  pick: ["text"],
  accent: ["on-accent"],
  // 削除のボタンと、選択肢の選んだ記号
  danger: ["on-accent"],
  success: ["on-accent"],
  text: ["bg"],
  "success-soft": ["text", "muted", "accent", "success"],
  "danger-soft": ["text", "muted", "accent", "danger"],
  "warning-soft": ["text", "muted", "warning"],
  "code-bg": [
    "code-text",
    "code-line",
    "code-keyword",
    "code-string",
    "code-comment",
  ],
};

// コールアウトの題の色（data-callout ごと。note・info は info）
const CALLOUTS = [
  "info",
  "success",
  "warning",
  "danger",
  "callout-abstract",
  "callout-important",
  "callout-caution",
];

// 文の中のコードが置かれる地ごとの、コードの文字の色。
// 紙の上では、置かれた文字の色（引用の muted、リンクの accent など）を引き継ぐ。
// 取り込む前の確認（success-soft・danger-soft）とコールアウトの中では、リンクの中のほかは text
const INLINE_CODE_ON: Record<string, string[]> = {
  bg: ["text", "muted", "accent"],
  surface: ["text"],
  // 指を乗せた選択肢
  "accent-soft": ["text"],
  "success-soft": ["text", "accent"],
  "danger-soft": ["text", "accent"],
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

// top を ratio だけ bottom に重ねた色
function mix(top: string, bottom: string, ratio: number) {
  const bytes = [1, 3, 5].map((i) => {
    const [a, b] = [top, bottom].map((hex) =>
      parseInt(hex.slice(i, i + 2), 16),
    );
    return Math.round(a * ratio + b * (1 - ratio));
  });
  return `#${bytes.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

const cases = sceneThemes.flatMap(({ value }) =>
  (["light", "dark"] as const).map(
    (brightness) => [value, brightness] as const,
  ),
);

describe.each(cases)("%s の %s", (sceneTheme, brightness) => {
  const color = (name: string) => tokenColor(css, brightness, name, sceneTheme);

  test.each(
    Object.entries(TEXT_ON).flatMap(([ground, texts]) =>
      texts.map((text) => [text, ground]),
    ),
  )("%s の文字は、%s の地の上で 4.5:1 以上", (text, ground) => {
    expect(contrast(color(text), color(ground))).toBeGreaterThanOrEqual(4.5);
  });

  // src/components/choice.tsx の bg-success/15
  test("選ばなかった正解の記号は、success-soft に success を 15% 重ねた地の上で 4.5:1 以上", () => {
    const success = color("success");
    const ground = mix(success, color("success-soft"), 0.15);
    expect(contrast(success, ground)).toBeGreaterThanOrEqual(4.5);
  });

  // コールアウトの地は、題の色を 10% 混ぜた bg（src/styles/question-body.css）
  const calloutGround = (callout: string) =>
    mix(color(callout), color("bg"), 0.1);
  // 文の中のコードの地は、置かれた地に text を 9% 重ねる
  const codeGround = (ground: string) => mix(color("text"), ground, 0.09);

  test.each(CALLOUTS)(
    "%s のコールアウトの題と中の文は、その地の上で 4.5:1 以上",
    (callout) => {
      const ground = calloutGround(callout);
      for (const text of [callout, "text", "muted", "accent"]) {
        expect(
          contrast(color(text), ground),
          `${text} の文字`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    },
  );

  test.each(CALLOUTS)(
    "%s のコールアウトの、文の中のコードは 4.5:1 以上",
    (callout) => {
      const ground = codeGround(calloutGround(callout));
      for (const text of ["text", "accent"]) {
        expect(
          contrast(color(text), ground),
          `${text} の文字`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    },
  );

  test.each(
    Object.entries(INLINE_CODE_ON).flatMap(([ground, texts]) =>
      texts.map((text) => [text, ground]),
    ),
  )("%s の文の中のコードは、%s の地の上で 4.5:1 以上", (text, ground) => {
    expect(
      contrast(color(text), codeGround(color(ground))),
    ).toBeGreaterThanOrEqual(4.5);
  });
});
