import { ART_WIDTH, At, Disc, Halo, Stretch } from "./place";

// いくつかのテーマの絵で使う形。小数を丸めるのは、サーバーとブラウザで sin の最後の桁が違っても、同じ HTML にするため

// 線形合同法（値は Numerical Recipes のもの）。ものを散らすだけなので、質のよい乱数は要らない。
// 種を決めて使い、開くたび・撮るたびに並びが変わらないようにする
export function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 2 ** 32;
    return state / 2 ** 32;
  };
}

// 星・雪。絵の上から band（絵の高さに対する割合）までの間に散らす。opacity は、いちばん濃いものの濃さ
export function Dots({
  count,
  band = 1,
  seed,
  color = "#ffffff",
  opacity = 0.7,
}: {
  count: number;
  band?: number;
  seed: number;
  color?: string;
  opacity?: number;
}) {
  const random = seededRandom(seed);
  return Array.from({ length: count }, (_, index) => (
    <Disc
      key={index}
      x={random() * ART_WIDTH}
      y={random() * band}
      r={0.5 + random() * 0.9}
      color={color}
      opacity={Number((opacity * (0.4 + random() * 0.6)).toFixed(4))}
    />
  ));
}

// 山・丘・波。稜線の高さを y とし、下は絵の下の端まで塗る。phase は波のずれ、detail は波の細かさ
export function Ridge({
  y,
  swing,
  color,
  phase,
  detail = 0.42,
}: {
  y: number;
  swing: number;
  color: string;
  phase: number;
  detail?: number;
}) {
  const path = ridgePath(10, (x) => {
    const angle = (detail * x) / 10;
    return (
      -swing *
      (Math.sin(0.67 * angle + phase) +
        0.45 * Math.sin(1.67 * angle + 2 * phase))
    );
  });
  return (
    <At y={y}>
      <path d={path} fill={color} />
    </At>
  );
}

// 稜線の形（SVG のパス）。step ごとに heightAt で高さを決め、下は絵の下の端より先まで塗る（はみ出した分は絵の枠が切る）
export function ridgePath(step: number, heightAt: (x: number) => number) {
  const ridge = [];
  for (let x = 0; x <= ART_WIDTH; x += step) {
    ridge.push(`${x} ${heightAt(x).toFixed(1)}`);
  }
  return `M${ridge.join("L")}V9999H0Z`;
}

// 雪山。y は頂上、height は頂上から裾までで、どちらも絵の高さに対する割合
export function SnowMountain({
  x,
  y,
  halfWidth,
  height,
  color,
  snow,
}: {
  x: number;
  y: number;
  halfWidth: number;
  height: number;
  color: string;
  snow: string;
}) {
  const pathOf = (points: number[][]) =>
    polygon(
      points.map(([dx, dy]) => [x + dx * halfWidth, (y + dy * height) * 100]),
    );
  return (
    <Stretch>
      <path d={pathOf(MOUNTAIN)} fill={color} />
      <path d={pathOf(SNOW)} fill={snow} />
    </Stretch>
  );
}

// 頂上を原点とし、横は halfWidth、縦は height に対する割合
const MOUNTAIN = [
  [-1, 1],
  [0, 0],
  [1, 1],
];
const SNOW = [
  [0, 0],
  [0.3, 0.3],
  [0.1, 0.24],
  [-0.04, 0.36],
  [-0.16, 0.22],
  [-0.28, 0.28],
];

// 横に並ぶもみの木。y は根元、height は木の高さの目安で、どちらも絵の高さに対する割合。
// 横の幅は、絵の高さが drawnHeight（幅 390 で描いたときの値）のときに、木の形が決めた形になるようにする
export function Firs({
  y,
  count,
  height,
  color,
  seed,
  drawnHeight,
}: {
  y: number;
  count: number;
  height: number;
  color: string;
  seed: number;
  drawnHeight: number;
}) {
  const random = seededRandom(seed);
  const path = Array.from({ length: count }, (_, index) => {
    const x = ((index + 0.5) * ART_WIDTH) / count + (random() - 0.5) * 9;
    const tall = height * (0.65 + random() * 0.55);
    return polygon(
      FIR.map(([dx, dy]) => [
        x + dx * tall * drawnHeight,
        (y + dy * tall) * 100,
      ]),
    );
  }).join("");
  return (
    <Stretch>
      <path d={path} fill={color} />
    </Stretch>
  );
}

// 根元の真ん中を原点とし、横も縦も木の高さに対する割合
const FIR = [
  [0, -1],
  [0.182, -0.5],
  [0.104, -0.5],
  [0.26, 0.02],
  [-0.26, 0.02],
  [-0.104, -0.5],
  [-0.182, -0.5],
];

// 結果の絵の、得点を書く丸と、まわりの光。位置と大きさは、得点の文字（result-view.tsx の Score）と合わせる
export function ScoreDisc({
  color,
  glow,
}: {
  color: string;
  glow: { color: string; opacity?: number; core?: number };
}) {
  return (
    <>
      <Halo x={195} y={0.6} r={170} {...glow} />
      <Disc x={195} y={0.6} r={58} color={color} />
    </>
  );
}

function polygon(points: number[][]) {
  return `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(2)}`).join("L")}Z`;
}
