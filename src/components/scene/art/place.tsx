// 絵の中のものの置き方。絵の高さは画面で変わるので、
// 高さの位置（y）は絵の高さに対する割合（0〜1）、そのほかの長さは幅 390 で描いたときの値（絵の幅に合わせて広がる）にする。
// dy は、y の高さからさらに下へ動かす長さ（幅 390 での値）

export const ART_WIDTH = 390;

type Position = { x: number; y: number; dy?: number };

// 形を崩さない層。(x, y) を原点とし、幅 390 での長さで描いた SVG の中身を置く。上下にはみ出した分は、絵の枠が切る
export function At({
  x = 0,
  y,
  dy,
  scale = 1,
  testId,
  children,
}: Partial<Position> & {
  y: number;
  scale?: number;
  testId?: string;
  children: React.ReactNode;
}) {
  const moved = x !== 0 || scale !== 1;
  return (
    <svg
      viewBox={`0 0 ${ART_WIDTH} 100`}
      // 高さの丸めで、山が絵の端まで届かなくなることがあるので、はみ出す側に合わせる
      preserveAspectRatio="xMinYMin slice"
      className="absolute left-0 w-full overflow-visible"
      style={{ top: top(y, dy) }}
    >
      <g
        data-testid={testId}
        transform={moved ? `translate(${x} 0) scale(${scale})` : undefined}
      >
        {children}
      </g>
    </svg>
  );
}

// 縦に伸びる層。横は幅 390 での値、縦は絵の高さに対する % で描いた SVG の中身を、絵の全体に広げる。
// 線を引くときは、太さがゆがまないように vectorEffect="non-scaling-stroke" を付ける
export function Stretch({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox={`0 0 ${ART_WIDTH} 100`}
      preserveAspectRatio="none"
      className="absolute inset-0 size-full"
    >
      {children}
    </svg>
  );
}

type RoundProps = Position & { r: number; color: string; opacity?: number };

export function Disc({
  color,
  opacity,
  testId,
  ...position
}: RoundProps & { testId?: string }) {
  return (
    <div
      data-testid={testId}
      className="rounded-full"
      style={{ ...place(position), backgroundColor: color, opacity }}
    />
  );
}

// 光。半径の core % まで同じ濃さで、そこから外へ向かって薄くなる。
// SVG のグラデーションにしないのは、id が同じ画面のほかの絵とぶつからないようにするため
export function Halo({
  color,
  opacity,
  core = 10,
  ...position
}: RoundProps & { core?: number }) {
  return (
    <div
      style={{
        ...place(position),
        backgroundImage: `radial-gradient(closest-side, ${color} ${core}%, transparent)`,
        opacity,
      }}
    />
  );
}

// 真ん中が (x, y)、半径が r になるように置く
export function place({
  x,
  y,
  dy,
  r,
}: Position & { r: number }): React.CSSProperties {
  const size = cqw(r * 2);
  return {
    position: "absolute",
    left: percent(x / ART_WIDTH),
    top: top(y, dy),
    width: size,
    height: size,
    translate: "-50% -50%",
  };
}

function top(y: number, dy = 0) {
  return dy === 0 ? percent(y) : `calc(${percent(y)} + ${cqw(dy)})`;
}

function percent(ratio: number) {
  return `${(ratio * 100).toFixed(2)}%`;
}

function cqw(length: number) {
  return `${((length * 100) / ART_WIDTH).toFixed(3)}cqw`;
}
