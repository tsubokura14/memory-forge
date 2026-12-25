import { readFileSync } from "node:fs";
import { afterEach, describe, expect, test, vi } from "vitest";
import { sceneThemes } from "@/components/scene-theme";
import { extractAppColors, readAppColors, tokenColor } from "./app-colors";

const css = `
/* 色相は :root { } に書く */
@theme {
  --color-*: initial;
  --color-bg: oklch(0.987 0.007 var(--hue-base));
  --color-success: #226449;
  --color-scene-bar: #19173d;
}

:root {
  --hue-base: 305;
  --hue-accent: 38;
  --color-code-bg: oklch(0.27 0.05 var(--hue-base));
}

[data-scene-theme="sea"] {
  --hue-base: 215;
  --color-scene-bar: #0e485f;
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

describe("テーマを選んだ tokenColor", () => {
  test("テーマの色相と色で上書きし、上書きしていない色は一晩の旅と同じ", () => {
    expect(tokenColor(css, "light", "scene-bar", "sea")).toBe("#0e485f");
    expect(tokenColor(css, "dark", "bg", "sea")).not.toBe(
      tokenColor(css, "dark", "bg"),
    );
    expect(tokenColor(css, "light", "success", "sea")).toBe("#226449");
  });

  test("テーマの区切りがなければ、例外を投げる", () => {
    expect(() => tokenColor(css, "light", "bg", "moon")).toThrow();
  });
});

describe("extractAppColors", () => {
  test("テーマごとの上の帯と、開いた直後の地（一晩の旅のダークの bg）の色を取り出す", () => {
    expect(extractAppColors(css)).toEqual({
      bar: { night: "#19173d", sea: "#0e485f" },
      launch: "#1d1526",
    });
  });

  test("今の tokens.css から、選べるテーマのすべての帯の色を取り出せる", () => {
    const tokens = readFileSync("src/styles/tokens.css", "utf8");
    const colors = extractAppColors(tokens);
    expect(colors.launch).toMatch(/^#[0-9a-f]{6}$/);
    expect(Object.keys(colors.bar)).toEqual(sceneThemes.map((t) => t.value));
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
