import { readFileSync } from "node:fs";
import { afterEach, describe, expect, test, vi } from "vitest";
import { extractAppColors, readAppColors } from "./app-colors";

const css = `
@theme {
  --color-*: initial;
  --color-bg: #fbf8f1;
  --color-border: #e2dac7;
  --color-accent: #6a4a8c;
  --color-accent-soft: color-mix(in srgb, var(--color-accent) 10%, var(--color-bg));
}

:root {
  --soft-accent: 10%;
}

[data-theme="dark"] {
  color-scheme: dark;
  --color-bg: #1d1c19;
  --color-accent: #b9a0dc;
}
`;

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("extractAppColors", () => {
  test("ライトは @theme から、ダークは [data-theme=dark] から、bg と accent を取り出す", () => {
    expect(extractAppColors(css)).toEqual({
      light: { bg: "#fbf8f1", accent: "#6a4a8c" },
      dark: { bg: "#1d1c19", accent: "#b9a0dc" },
    });
  });

  test("今の tokens.css から取り出せる", () => {
    const tokens = readFileSync("src/styles/tokens.css", "utf8");
    const colors = extractAppColors(tokens);
    expect(colors.light.bg).toMatch(/^#[0-9a-f]{6}$/i);
    expect(colors.dark.accent).toMatch(/^#[0-9a-f]{6}$/i);
  });

  test("ダークの accent がなければ、例外を投げる", () => {
    expect(() =>
      extractAppColors(css.replace("--color-accent: #b9a0dc;", "")),
    ).toThrow();
  });

  test("ダークの区切りがなければ、例外を投げる", () => {
    expect(() =>
      extractAppColors(css.replace('[data-theme="dark"]', ".other")),
    ).toThrow();
  });
});

describe("readAppColors", () => {
  test("APP_COLORS を読む", () => {
    const colors = extractAppColors(css);
    vi.stubEnv("APP_COLORS", JSON.stringify(colors));
    expect(readAppColors()).toEqual(colors);
  });

  test("APP_COLORS がなければ、例外を投げる", () => {
    vi.stubEnv("APP_COLORS", undefined);
    expect(() => readAppColors()).toThrow();
  });
});
