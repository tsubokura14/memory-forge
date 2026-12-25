// CSS の外で使う色（決まりと前提は docs/design.md の「CSS の外で使う色も、トークンから取り出す」）

export type AppColors = {
  // スマホの画面のいちばん上の帯。テーマの英語の名前ごと
  bar: Record<string, string>;
  // ホーム画面から開いた直後の地と、Android の下の帯（ダークの紙の地）
  launch: string;
};

export type Brightness = "light" | "dark";

// 区切り（`@theme` など）のあとの、最初の { } の中身。トークンの区切りは入れ子の { } を持たない
function block(css: string, selector: string): string {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) throw new Error(`tokens.css に ${selector} がない`);
  const open = css.indexOf("{", start);
  const close = css.indexOf("}", open);
  return css.slice(open + 1, close);
}

function value(body: string, name: string): string | undefined {
  return new RegExp(`(?:^|[\\s;])${name}:\\s*([^;]+);`).exec(body)?.[1].trim();
}

// oklch を sRGB の16進の色にする（式は CSS Color 4）。sRGB で出せない色は、成分ごとに端の値で止める
function oklchToHex(lightness: number, chroma: number, hue: number): string {
  const angle = (hue * Math.PI) / 180;
  const a = chroma * Math.cos(angle);
  const b = chroma * Math.sin(angle);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const hex = linear.map((c) => {
    const srgb = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
    const byte = Math.round(Math.min(Math.max(srgb, 0), 1) * 255);
    return byte.toString(16).padStart(2, "0");
  });
  return `#${hex.join("")}`;
}

// コメントの中の文字を、区切りや値と取り違えない
function withoutComments(css: string) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

// トークンの色（--color- のあとの名前で選ぶ）を、16進の色で返す。
// 色相の変数を使う oklch も16進に直すのは、マニフェストを読むブラウザが、oklch を読めるとは限らないため。
// 見つからない・読めない値なら、違う色のまま出さないように例外を投げて、ビルドを止める
export function tokenColor(
  css: string,
  brightness: Brightness,
  name: string,
  sceneTheme = "night",
): string {
  const source = withoutComments(css);
  const root = block(source, ":root");
  const dark = block(source, '[data-theme="dark"]');
  // 一晩の旅の値は :root と @theme にあるので、区切りがない
  const scene =
    sceneTheme === "night"
      ? ""
      : block(source, `[data-scene-theme="${sceneTheme}"]`);
  const raw =
    value(scene, `--color-${name}`) ??
    (brightness === "dark" ? value(dark, `--color-${name}`) : undefined) ??
    value(block(source, "@theme"), `--color-${name}`) ??
    value(root, `--color-${name}`);
  if (!raw) throw new Error(`tokens.css に --color-${name} がない`);
  if (/^#[0-9a-f]{6}$/i.test(raw)) return raw.toLowerCase();

  const oklch = /^oklch\(([\d.]+) ([\d.]+) var\((--hue-[a-z]+)\)\)$/.exec(raw);
  const hue = oklch && (value(scene, oklch[3]) ?? value(root, oklch[3]));
  if (!oklch || !hue) {
    throw new Error(`tokens.css の --color-${name} の値（${raw}）を読めない`);
  }
  return oklchToHex(Number(oklch[1]), Number(oklch[2]), Number(hue));
}

// next.config.ts が、ビルドのときに tokens.css の文字から取り出す
export function extractAppColors(css: string): AppColors {
  const others = withoutComments(css).matchAll(
    /\[data-scene-theme="([a-z]+)"\] \{/g,
  );
  const names = ["night", ...Array.from(others, (match) => match[1])];
  return {
    bar: Object.fromEntries(
      names.map((name) => [name, tokenColor(css, "light", "scene-bar", name)]),
    ),
    launch: tokenColor(css, "dark", "bg"),
  };
}

// next.config.ts がビルドのときに埋め込んだ値を読む
export function readAppColors(): AppColors {
  const raw = process.env.APP_COLORS;
  if (!raw) throw new Error("APP_COLORS がない（next.config.ts で埋め込む）");
  return JSON.parse(raw) as AppColors;
}
