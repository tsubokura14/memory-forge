// 絵「一晩の旅」のデータ。長さは、幅 390 で描いたときの値（絵の幅に合わせて広がる）。高さの位置（y）は、絵の高さに対する割合。
// 絵の中の色は、この絵だけのものなので、トークンにせずここに書く（絵の上の文字・炎・数の色は tokens.css の scene-*）

export const ART_WIDTH = 390;

// dusk は夕暮れ（ホーム・ログイン）、evening は夜のはじめ（解く準備など）、night は夜空（解く）、dawn は朝焼け（結果）
export type ArtName = "dusk" | "evening" | "night" | "dawn";

type Hill = { y: number; swing: number; color: string };

export type Art = {
  // 上から下へのグラデーション
  sky: string[];
  // 上から band（絵の高さに対する割合）までの間に散らす
  stars?: { count: number; band: number };
  // 夕日と、結果の得点の丸。山の後ろに置く
  disc?: {
    x: number;
    y: number;
    r: number;
    color: string;
    halo?: { r: number; color: string };
  };
  // 奥から手前の順
  hills: Hill[];
};

export const NIGHT_JOURNEY: Record<ArtName, Art> = {
  dusk: {
    sky: ["#3a2d6b", "#a34f78", "#f59a68"],
    stars: { count: 14, band: 0.3 },
    disc: { x: 292, y: 0.58, r: 34, color: "#ffd98f" },
    hills: [
      { y: 0.62, swing: 14, color: "#8a4470" },
      { y: 0.75, swing: 11, color: "#5a3264" },
      { y: 0.88, swing: 7, color: "#33224f" },
    ],
  },
  evening: {
    sky: ["#231f52", "#6a3f78", "#c9687a"],
    stars: { count: 34, band: 0.6 },
    hills: [
      { y: 0.64, swing: 12, color: "#5a3a70" },
      { y: 0.84, swing: 8, color: "#2f2350" },
    ],
  },
  night: {
    sky: ["#11143a", "#2f2a64"],
    stars: { count: 46, band: 1 },
    hills: [],
  },
  dawn: {
    sky: ["#4a5ba0", "#e8917f", "#ffd99a"],
    disc: {
      x: 195,
      y: 0.6,
      r: 58,
      color: "#fff4cf",
      halo: { r: 170, color: "rgb(255 243 196 / 0.85)" },
    },
    hills: [
      { y: 0.76, swing: 12, color: "#c9788a" },
      { y: 0.88, swing: 9, color: "#8a5a8c" },
    ],
  },
};

// 解く絵の、道の上のもの
export const TRAIL = {
  road: "rgb(255 255 255 / 0.4)",
  moon: { r: 11, color: "#fff0cc" },
  moonHalo: { r: 30, color: "rgb(255 231 179 / 0.7)" },
  correct: { r: 6, color: "#ffe2a0" },
  correctHalo: { r: 11, color: "rgb(255 226 160 / 0.35)" },
  incorrect: { r: 3.6, color: "#ffab9a" },
};

export type Star = { x: number; y: number; r: number; opacity: number };

// 星の並び。x と y は 0〜1。開くたび・撮るたびに変わらないように、決まった種の乱数で決める
export function starsOf({ count, band }: NonNullable<Art["stars"]>): Star[] {
  const random = seededRandom(7);
  return Array.from({ length: count }, () => ({
    x: random(),
    y: random() * band,
    r: 0.5 + random() * 0.9,
    opacity: 0.3 + random() * 0.45,
  }));
}

// 線形合同法（値は Numerical Recipes のもの）。星を散らすだけなので、質のよい乱数は要らない
function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 2 ** 32;
    return state / 2 ** 32;
  };
}

// 山ごとの、大きい波と細かい波のずれ。奥の山から順に使う
const PHASES = [
  [-2.69, -2.29],
  [-1.1, 0.89],
  [0.88, -1.38],
];

// 山の形（SVG のパス）。稜線の高さを y = 0 とし、下は絵の下の端より先まで塗る（はみ出した分は絵の枠が切る）。
// 小数を丸めるのは、サーバーとブラウザで sin の最後の桁が違っても、同じ HTML にするため
export function hillPath(index: number, swing: number) {
  const [large, small] = PHASES[index];
  const ridge = [];
  for (let x = 0; x <= ART_WIDTH; x += 5) {
    const wave =
      Math.sin(0.028 * x + large) + 0.45 * Math.sin(0.07 * x + small);
    ridge.push(`${x} ${(swing * wave).toFixed(1)}`);
  }
  return `M${ridge.join("L")}V9999H0Z`;
}
