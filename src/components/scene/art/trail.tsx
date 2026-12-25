import type { SolveTrail, TrailMark } from "@/server/solve/trail";
import { ART_WIDTH, Halo, place, top } from "./place";

// 解く絵の道。t は 0（左の端）〜1（右の端）、x は幅 390 での値、y は絵の高さに対する割合
export type RoadPoint = { x: number; y: number };
export type RoadAt = (t: number) => RoadPoint;

// 左右を 28 ずつ空ける
export function roadX(t: number) {
  return 28 + 334 * t;
}

// 点の道の上に、終えた問題のしるしと、今いる場所の絵を置く。
// here は今いる場所の絵を描く。テストが場所を見るので、動く絵に testId の trail-here を付ける
export function JourneyTrail({
  trail,
  roadAt,
  here,
}: {
  trail: SolveTrail;
  roadAt: RoadAt;
  here: (point: RoadPoint) => React.ReactNode;
}) {
  return (
    <>
      <Road roadAt={roadAt} />
      {trail.marks.map((mark) => (
        <Mark key={mark.index} kind={mark.kind} {...roadAt(mark.t)} />
      ))}
      {here(roadAt(trail.here))}
    </>
  );
}

// dy は、道の高さからさらに下へ動かす長さ（幅 390 での値）
export function Road({ roadAt, dy }: { roadAt: RoadAt; dy?: number }) {
  const points = Array.from({ length: 41 }, (_, i) => {
    const { x, y } = roadAt(i / 40);
    return `${(x / ART_WIDTH).toFixed(4)} ${y.toFixed(4)}`;
  });
  return (
    <svg
      viewBox="0 0 1 1"
      preserveAspectRatio="none"
      className="absolute left-0 size-full"
      style={{ top: top(0, dy) }}
    >
      {/* 絵の形に合わせて縦横が別々に伸びるので、点の形と間がゆがまないように、線だけ伸ばさない */}
      <path
        d={`M${points.join("L")}`}
        fill="none"
        stroke="rgb(255 255 255 / 0.4)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="1 6"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

// 正解は光る星、不正解は輪
function Mark({ kind, x, y }: RoadPoint & Pick<TrailMark, "kind">) {
  if (kind === "incorrect") {
    return (
      <svg
        data-testid="trail-mark"
        data-kind={kind}
        viewBox="-5 -5 10 10"
        style={place({ x, y, r: 4.5 })}
      >
        <circle r="4" fill="none" stroke="#ffab9a" strokeWidth="1.8" />
      </svg>
    );
  }
  return (
    <div data-testid="trail-mark" data-kind={kind}>
      <Halo x={x} y={y} r={11} color="rgb(255 226 160 / 0.35)" core={0} />
      <svg
        viewBox="-1 -1 2 2"
        className="overflow-visible"
        style={place({ x, y, r: 6 })}
      >
        <path
          d="M0-1Q.1-.1 1 0 .1.1 0 1-.1.1-1 0-.1-.1 0-1Z"
          fill="#ffe2a0"
          stroke="#ffe2a0"
          strokeWidth="0.2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
