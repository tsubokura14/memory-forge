import { useId } from "react";
import { At, Halo, Stretch, top } from "./place";
import { Dots, Ridge, ScoreDisc, Yacht } from "./shapes";
import { JourneyTrail, type RoadPoint } from "./trail";
import type { ThemeArt } from "./types";

// 波の細かさ。山や丘より細かくする
const WAVE = 1.4;

// 灯台の岬。夕暮れの灯台（home）、夜の沖（setup）、灯台へ向かう小舟（solve）、朝の岬（result）
export const lighthouse: ThemeArt = {
  home: {
    sky: ["#1c2f56", "#5a6f9c", "#f0b39d"],
    layers: (
      <>
        <Dots count={16} band={0.3} seed={7} />
        <Beam x={306} y={0.7} dy={-77} length={-190} spread={26} />
        <Beam x={306} y={0.7} dy={-77} length={120} spread={16} />
        <Ridge y={0.7} swing={3} color="#46648f" phase={1} detail={WAVE} />
        <Cape x={226} y={0.7} color="#2a3a5e" />
        <Tower x={306} y={0.7} scale={0.9} />
        <Ridge y={0.8} swing={4} color="#2f4c78" phase={3} detail={WAVE} />
        <Ridge y={0.89} swing={4} color="#1f365d" phase={5} detail={WAVE} />
        <Gull x={206} y={0.3} scale={0.9} />
        <Gull x={232} y={0.24} scale={0.7} />
      </>
    ),
  },
  setup: {
    sky: ["#182a50", "#3f5c8f", "#8c9cc0"],
    layers: (
      <>
        <Dots count={34} band={0.5} seed={9} />
        <Beam x={322} y={0.6} dy={-43} length={-150} spread={16} />
        <Cape x={268} y={0.6} color="#24365c" />
        <Tower x={322} y={0.6} scale={0.5} />
        <Ridge y={0.64} swing={3} color="#36547f" phase={2} detail={WAVE} />
        <Yacht x={222} y={0.7} scale={0.8} />
        <Ridge y={0.76} swing={4} color="#223b64" phase={4} detail={WAVE} />
      </>
    ),
  },
  solve: {
    sky: ["#0e1a3a", "#2a4170"],
    layers: (
      <>
        <Dots count={40} band={0.6} seed={13} />
        {/* 途中を薄くするのは、上に重なる正解・不正解の数を読めるようにするため */}
        <Beam
          x={376}
          y={0.74}
          dy={-26}
          length={-330}
          spread={15}
          stops={[
            [0, 0.42],
            [0.03, 0.12],
            [0.37, 0.12],
            [0.46, 0.24],
            [1, 0],
          ]}
        />
        <Ridge y={0.7} swing={2} color="#1d3157" phase={1} detail={WAVE} />
        <Cape x={340} y={0.72} color="#14213f" />
        <Tower x={376} y={0.74} scale={0.3} />
      </>
    ),
    trail: (trail) => (
      <JourneyTrail
        trail={trail}
        roadAt={lighthouseRoad}
        here={(point) => <Boat {...point} />}
      />
    ),
  },
  result: {
    sky: ["#33508a", "#e39a8c", "#ffe0b4"],
    layers: (
      <>
        <ScoreDisc color="#fff5da" glow={{ color: "#fff0c8", opacity: 0.8 }} />
        <Ridge y={0.76} swing={3} color="#7f8fb5" phase={1} detail={WAVE} />
        <Cape x={268} y={0.72} color="#34466e" />
        <Tower x={338} y={0.71} scale={0.95} />
        <Ridge y={0.82} swing={4} color="#4f6c9c" phase={3} detail={WAVE} />
        <Ridge y={0.91} swing={4} color="#34507f" phase={5} detail={WAVE} />
        <Gull x={70} y={0.42} scale={1} />
        <Gull x={104} y={0.36} scale={0.75} />
        <Gull x={52} y={0.52} scale={0.65} />
      </>
    ),
  },
};

// 波に揺れる道。右の端の灯台に重ならないように、ほかのテーマより手前で終わる
function lighthouseRoad(t: number): RoadPoint {
  return { x: 28 + 320 * t, y: 0.64 + 0.02 * Math.sin(4 * Math.PI * t) };
}

function Boat({ x, y }: RoadPoint) {
  return (
    <>
      <Halo x={x + 7} y={y} dy={-9} r={24} color="#ffd98a" opacity={0.6} />
      <At x={x} y={y} testId="trail-here">
        <path d="M-15-2H16L10 7H-10Z" fill="#fdf4e8" />
        <path d="M-13 1H14" stroke="#d9503f" strokeWidth="2.4" />
        <rect x="-7" y="-10" width="12" height="8" rx="1.5" fill="#f3d9bd" />
        <rect x="-4" y="-8" width="6" height="4" fill="#ffcf6a" />
      </At>
    </>
  );
}

// 灯台の光。原点は明かりのところ。length だけ横へ伸び（負は左）、先で上下に spread ずつ広がる。
// stops は、明かりからの割合と、そこでの濃さ
function Beam({
  x,
  y,
  dy,
  length,
  spread,
  stops = [
    [0, 0.5],
    [1, 0],
  ],
}: {
  x: number;
  y: number;
  dy: number;
  length: number;
  spread: number;
  stops?: [offset: number, opacity: number][];
}) {
  const id = useId();
  return (
    <At x={x} y={y} dy={dy}>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2={length}>
        {stops.map(([offset, opacity]) => (
          <stop
            key={offset}
            offset={offset}
            stopColor="#ffe9a8"
            stopOpacity={opacity}
          />
        ))}
      </linearGradient>
      <path
        d={`M0-2L${length}-${spread}V${spread}L0 2Z`}
        fill={`url(#${id})`}
      />
    </At>
  );
}

// 右の端まで続く岬。x は左の端、y は上の平らなところの高さ
function Cape({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <>
      {/* 上の 26 だけは形を崩さず、その下の崖を、絵の下の端まで伸ばす */}
      <div className="absolute inset-x-0 bottom-0" style={{ top: top(y, 26) }}>
        <Stretch>
          <path d={`M${x + 14} 0H390V100H${x}Z`} fill={color} />
        </Stretch>
      </div>
      <At y={y}>
        <path
          d={`M${x + 14} 26L${x + 34} 8 ${x + 60} 0 390-3V26.5H${x + 14}Z`}
          fill={color}
        />
      </At>
    </>
  );
}

// 灯台。原点は足元
function Tower({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <>
      <Halo
        x={x}
        y={y}
        dy={-86 * scale}
        r={46 * scale}
        color="#ffe08a"
        opacity={0.75}
      />
      <At x={x} y={y} scale={scale}>
        <path d="M-13 0H13L8-78H-8Z" fill="#fdf4e8" />
        <path
          d="M-12.2-12H12.2L11.2-28H-11.2ZM-10.2-44H10.2L9.2-60H-9.2Z"
          fill="#d9503f"
        />
        <rect x="-11" y="-81" width="22" height="4" rx="1.5" fill="#22304f" />
        <path d="M-6-92H6V-81H-6Z" fill="#fff0b0" />
        <path d="M-9-91L0-102 9-91Z" fill="#d9503f" />
        <rect x="-3" y="-9" width="6" height="9" rx="3" fill="#22304f" />
      </At>
    </>
  );
}

function Gull({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <At x={x} y={y} scale={scale}>
      <path
        d="M-9-3Q-4-7 0 0 4-7 9-3"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </At>
  );
}
