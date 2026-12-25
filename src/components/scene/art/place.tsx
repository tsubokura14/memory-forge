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
// 線を引くときは StretchLine を使う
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

// 高さ y から絵の下の端までの間だけに広げる Stretch。中身の縦は、その間に対する %
export function StretchBelow({
  y,
  dy,
  children,
}: {
  y: number;
  dy?: number;
  children: React.ReactNode;
}) {
  return (
    <div className="absolute inset-x-0 bottom-0" style={{ top: top(y, dy) }}>
      <Stretch>{children}</Stretch>
    </div>
  );
}

// 高さ y に置く中身を、高さ from から、少なくとも gap（幅 390 での長さ）だけ下に離す。足りている間は動かさない
export function KeepBelow({
  y,
  from,
  gap,
  children,
}: {
  y: number;
  from: number;
  gap: number;
  children: React.ReactNode;
}) {
  return (
    <div
      className="absolute inset-0"
      style={{ translate: `0 max(0px, ${cqw(gap)} - ${percent(y - from)})` }}
    >
      {children}
    </div>
  );
}

// Stretch の中の線。縦横が別々に伸びても太さがゆがまないように、線だけ伸ばさず、width（幅 390 での太さ）を絵の幅に合わせる
export function StretchLine({
  d,
  color,
  width,
}: {
  d: string;
  color: string;
  width: number;
}) {
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
      style={{ strokeWidth: cqw(width) }}
    />
  );
}

// 点の並ぶ線。points をつないで、縦だけ絵の高さに合わせて伸ばす。
// 絵の形に合わせて縦横が別々に伸びても、点の形と間がゆがまないように、線だけ伸ばさない
export function DottedLine({
  points,
  dy,
  color,
}: {
  points: { x: number; y: number }[];
  dy?: number;
  color: string;
}) {
  const path = points.map(
    ({ x, y }) => `${(x / ART_WIDTH).toFixed(4)} ${y.toFixed(4)}`,
  );
  return (
    <svg
      viewBox="0 0 1 1"
      preserveAspectRatio="none"
      className="absolute left-0 size-full"
      style={{ top: top(0, dy) }}
    >
      <path
        d={`M${path.join("L")}`}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="1 6"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

// 絵の高さに合わせて、縦にも横にも大きくなる層。下の端の真ん中を (x, y) とし、高さを height（絵の高さに対する割合）にする。
// 中身は、下の端の真ん中を原点とし、高さ 1・幅 ratio で描く
export function Upright({
  x,
  y,
  dy,
  height,
  ratio,
  children,
}: Position & { height: number; ratio: number; children: React.ReactNode }) {
  return (
    <svg
      viewBox={`${-ratio / 2} -1 ${ratio} 1`}
      className="absolute"
      style={{
        left: percent(x / ART_WIDTH),
        top: top(y - height, dy),
        height: percent(height),
        aspectRatio: ratio,
        translate: "-50%",
      }}
    >
      {children}
    </svg>
  );
}

// 絵が低くなるにつれて ratio まで薄くする、opacity の値。使うところは docs/design.md の「絵と紙の入れ物」
export function fadeOnShrink(ratio: number) {
  return `calc(1 - ${(1 - ratio).toFixed(2)} * var(--scene-shrink, 0))`;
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

// 光。半径の core % まで同じ濃さで、そこから外へ向かって薄くなる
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

export function cqw(length: number) {
  return `${((length * 100) / ART_WIDTH).toFixed(3)}cqw`;
}
