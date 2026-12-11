// CSS の外で使う色（docs/design.md の「CSS の外で使う色も、トークンから取り出す」）。
// next.config.ts から読み込むので、ほかのファイルを読み込まない

export type AppColors = {
  light: { bg: string; accent: string };
  dark: { bg: string; accent: string };
};

// 区切り（`@theme` など）のあとの、最初の { } の中身。トークンの区切りは入れ子の { } を持たない
function block(css: string, selector: string): string {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) throw new Error(`tokens.css に ${selector} がない`);
  const open = css.indexOf("{", start);
  const close = css.indexOf("}", open);
  return css.slice(open + 1, close);
}

function value(body: string, name: string, selector: string): string {
  const match = new RegExp(`(?:^|[\\s;])${name}:\\s*([^;]+);`).exec(body);
  if (!match) throw new Error(`tokens.css の ${selector} に ${name} がない`);
  return match[1].trim();
}

function pick(css: string, selector: string) {
  const body = block(css, selector);
  return {
    bg: value(body, "--color-bg", selector),
    accent: value(body, "--color-accent", selector),
  };
}

// tokens.css の文字から取り出す。見つからなければ、違う色のまま出さないように例外を投げてビルドを止める
export function extractAppColors(css: string): AppColors {
  return {
    light: pick(css, "@theme"),
    dark: pick(css, '[data-theme="dark"]'),
  };
}

// next.config.ts がビルドのときに埋め込んだ値を読む
export function readAppColors(): AppColors {
  const raw = process.env.APP_COLORS;
  if (!raw) throw new Error("APP_COLORS がない（next.config.ts で埋め込む）");
  return JSON.parse(raw) as AppColors;
}
