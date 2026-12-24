import { readFileSync } from "node:fs";
import { afterEach, describe, expect, test, vi } from "vitest";
import { extractAppColors, readAppColors, tokenColor } from "./app-colors";

const css = `
/* 色相は :root { } に書く */
@theme {
  --color-*: initial;
  --color-bg: oklch(0.987 0.007 var(--hue-base));
  --color-success: #226449;
  --color-scene-bar: #19173d;
  --color-icon-ground: #1d1c19;
  --color-icon-line: #b9a0dc;
  --color-icon-tab: #6a4a8c;
}

:root {
  --hue-base: 305;
  --hue-accent: 38;
  --color-code-bg: oklch(0.27 0.05 var(--hue-base));
}

[data-theme="dark"] {
  color-scheme: dark;
  --color-bg: oklch(0.215 0.035 var(--hue-base));
}
`;

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("tokenColor", () => {
  test("oklch と色相の変数を、16進の色に直す", () => {
    // 期待する値は、ブラウザが同じ式で描いた色（合意した画像の、紙の地）
    expect(tokenColor(css, "light", "bg")).toBe("#fcfaff");
    expect(tokenColor(css, "dark", "bg")).toBe("#1d1526");
  });

  test("16進の色はそのまま返し、ダークで上書きしていなければライトの値を使う", () => {
    expect(tokenColor(css, "dark", "success")).toBe("#226449");
  });

  test("@theme になければ、:root の値を使う", () => {
    expect(tokenColor(css, "light", "code-bg")).toMatch(/^#[0-9a-f]{6}$/);
  });

  test("色相の変数がなければ、例外を投げる", () => {
    expect(() =>
      tokenColor(css.replace("--hue-base: 305;", ""), "light", "bg"),
    ).toThrow();
  });
});

describe("extractAppColors", () => {
  test("上の帯・開いた直後の地（ダークの bg）・アイコンの色を取り出す", () => {
    expect(extractAppColors(css)).toEqual({
      bar: "#19173d",
      launch: "#1d1526",
      icon: { ground: "#1d1c19", line: "#b9a0dc", tab: "#6a4a8c" },
    });
  });

  test("今の tokens.css から取り出せる", () => {
    const tokens = readFileSync("src/styles/tokens.css", "utf8");
    expect(extractAppColors(tokens).launch).toMatch(/^#[0-9a-f]{6}$/);
  });

  test("要る色がなければ、例外を投げる", () => {
    expect(() =>
      extractAppColors(css.replace("--color-scene-bar: #19173d;", "")),
    ).toThrow();
  });

  test("ダークの区切りがなければ、例外を投げる", () => {
    expect(() =>
      extractAppColors(css.replace('[data-theme="dark"]', ".other")),
    ).toThrow();
  });
});

describe("readAppColors", () => {
  test("APP_COLORS がなければ、例外を投げる", () => {
    vi.stubEnv("APP_COLORS", undefined);
    expect(() => readAppColors()).toThrow();
  });
});
