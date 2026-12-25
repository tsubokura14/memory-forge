import { MAX_MARKED_QUESTIONS, type SolveTrail } from "@/server/solve/trail";
import { ART_WIDTH, At, cqw, Disc, Halo } from "./place";
import { Dots, Firs, Ridge, ScoreDisc, seededRandom } from "./shapes";
import { Road, roadX } from "./trail";
import type { ThemeArt } from "./types";

// 線路の高さ
const RAIL = 0.63;

// 雪の夜汽車。雪の町（home）、雪の森（setup）、橋を渡る汽車（solve）、着いた町（result）
export const train: ThemeArt = {
  home: {
    sky: ["#141d4a", "#2c3f7d", "#6f86bd"],
    layers: (
      <>
        <Disc x={318} y={0.26} r={19} color="#fff3cf" />
        <Ridge y={0.66} swing={10} color="#50659f" phase={1} />
        <Houses y={0.8} count={9} seed={23} />
        <Ridge y={0.82} swing={3} color="#e6eefc" phase={2} />
        <Dots count={60} band={0.95} seed={31} opacity={0.95} />
      </>
    ),
  },
  setup: {
    sky: ["#131c48", "#33488a"],
    layers: (
      <>
        <Disc x={326} y={0.27} r={17} color="#fff3cf" />
        <Ridge y={0.66} swing={12} color="#25366f" phase={1} />
        <Firs y={0.88} count={14} height={0.2} color="#17265a" seed={7} />
        <Ridge y={0.84} swing={4} color="#dfe8fa" phase={2} />
        <Dots count={50} seed={37} opacity={0.9} />
      </>
    ),
  },
  solve: {
    sky: ["#0f1740", "#2b3d7c"],
    layers: (
      <>
        <Ridge y={0.62} swing={8} color="#24346f" phase={2} />
        <Bridge />
        <Dots count={46} seed={41} opacity={0.85} />
      </>
    ),
    trail: (trail) => <Train trail={trail} />,
  },
  result: {
    sky: ["#18235a", "#4c5fa3", "#a9b8de"],
    layers: (
      <>
        <ScoreDisc color="#fff6da" glow={{ color: "#ffe9b0", opacity: 0.55 }} />
        {/* 種は、スマホの幅で得点の文字に重ならないように、真ん中の2軒が低くなるもの */}
        <div
          className="absolute inset-0"
          // 640px に近いスマホの幅では、家が大きくなるほどには絵が高くならず、屋根が得点の文字に重なるので、
          // 地面を、幅 390 のときと同じだけ丸の真ん中から離す（% は絵の高さ。0.86 と丸の真ん中の 0.6 の差）
          style={{ translate: `0 max(0px, ${cqw(78)} - 26%)` }}
        >
          <Houses y={0.86} count={8} seed={112} />
        </div>
        <Ridge y={0.88} swing={3} color="#eef3fe" phase={2} />
        <Dots count={70} band={0.95} seed={43} opacity={0.95} />
      </>
    ),
  },
};

// 車両1つの幅。total はこの回の問題の数
export function carWidth(total: number) {
  // 1問が1両なので、10問より多いと、決めた幅では隣と重なる。13問からは先頭の車両だけなので、縮めない
  const gap = (roadX(1) - roadX(0)) / total;
  return total > MAX_MARKED_QUESTIONS ? 30 : Math.min(30, gap - 3.4);
}

const CAR = {
  correct: { color: "#c8503f", light: "#ffe6a6" },
  incorrect: { color: "#5d3350", light: "#2a1a3a" },
};

// 終えた問題の車両をつないだ汽車。先頭の車両が、今いる場所
function Train({ trail }: { trail: SolveTrail }) {
  const width = carWidth(trail.total);
  const here = roadX(trail.here);
  return (
    <>
      <Road roadAt={(t) => ({ x: roadX(t), y: RAIL })} dy={-6} />
      {/* 前を照らす光 */}
      <Halo
        x={here + 18}
        y={RAIL}
        dy={-8}
        r={34}
        color="#ffe08a"
        opacity={0.6}
      />
      {trail.marks.map(({ index, kind, t }) => (
        <At key={index} x={roadX(t)} y={RAIL}>
          <g data-testid="trail-mark" data-kind={kind}>
            <Car width={width} rounded={2.5} {...CAR[kind]} />
          </g>
        </At>
      ))}
      <At x={here} y={RAIL} testId="trail-here">
        <Car width={width} rounded={5} color="#e8694d" light="#ffe6a6" />
      </At>
    </>
  );
}

// 線路の上の車両。原点は、線路の高さの車両の真ん中
function Car({
  width,
  rounded,
  color,
  light,
}: {
  width: number;
  rounded: number;
  color: string;
  light: string;
}) {
  return (
    <>
      <rect
        x={(-width / 2).toFixed(2)}
        y="-15"
        width={width.toFixed(2)}
        height="13"
        rx={rounded}
        fill={color}
      />
      {[-10.5, -2.5, 5.5].map((x) => (
        <rect key={x} x={x} y="-12" width="5" height="5" rx="1" fill={light} />
      ))}
      <circle cx="-7.5" cy="-1" r="2.4" fill="#0d1535" />
      <circle cx="7.5" cy="-1" r="2.4" fill="#0d1535" />
    </>
  );
}

// 橋。下は絵の下の端まで、アーチの並ぶ橋げたが続く
function Bridge() {
  return (
    <At y={RAIL}>
      <g fill="#0a1030">
        <rect width={ART_WIDTH} height="7" />
        {Array.from({ length: 8 }, (_, index) => (
          <path
            key={index}
            transform={`translate(${index * 50 - 5} 0)`}
            d="M0 5H50V9999H43V34A18 18 0 0 0 7 34V9999H0Z"
          />
        ))}
      </g>
    </At>
  );
}

// 屋根に雪の積もった家並み。y は地面の高さ
function Houses({
  y,
  count,
  seed,
}: {
  y: number;
  count: number;
  seed: number;
}) {
  const random = seededRandom(seed);
  const pitch = ART_WIDTH / count;
  const wall = pitch - 8;
  return (
    <At y={y}>
      {Array.from({ length: count }, (_, index) => {
        const height = (24 + random() * 22).toFixed(1);
        const x = (index * pitch + 3).toFixed(2);
        return (
          // 原点は、壁の左の上の角
          <g key={index} transform={`translate(${x} -${height})`}>
            {/* 地面の丘との間が空かないように、4 だけ下まで塗る */}
            <path
              d={`M-3 0L${(wall / 2).toFixed(2)}-15 ${(wall + 3).toFixed(2)} 0H${wall.toFixed(2)}V${Number(height) + 4}H0V0Z`}
              fill="#16224a"
            />
            <path
              d={`M-4 0L${(wall / 2).toFixed(2)}-16 ${(wall + 4).toFixed(2)} 0`}
              fill="none"
              stroke="#e9f0ff"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {[7, 22].map((window) => (
              <rect
                key={window}
                x={window}
                y="9"
                width="7"
                height="9"
                rx="1"
                fill={random() < 0.8 ? "#ffcf7a" : "#33457c"}
              />
            ))}
          </g>
        );
      })}
    </At>
  );
}
