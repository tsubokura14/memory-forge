import { At, Disc, Halo, place, Stretch } from "./place";
import { Firs, Ridge, ScoreDisc, seededRandom } from "./shapes";
import { JourneyTrail, roadX, type RoadPoint } from "./trail";
import type { ThemeArt } from "./types";

// 森のともしび。たき火のある森（home）、月夜の森（setup）、ランタンの進む森（solve）、夜明けの森（result）
export const forest: ThemeArt = {
  home: {
    sky: ["#0f3236", "#2c6b52", "#7fb56a"],
    layers: (
      <>
        <Firs y={0.76} count={15} height={0.42} color="#1f5445" seed={9} />
        <Ridge y={0.76} swing={3} color="#1f5445" phase={1} />
        <Firs y={0.86} count={9} height={0.36} color="#123c34" seed={23} />
        <Ridge y={0.84} swing={3} color="#0b2723" phase={3} />
        <Campfire x={286} y={0.81} scale={0.95} />
        <Fireflies
          x={150}
          y={0.4}
          width={220}
          height={0.3}
          count={9}
          seed={41}
        />
      </>
    ),
  },
  setup: {
    sky: ["#0e3034", "#28604d"],
    layers: (
      <>
        <Disc x={316} y={0.27} r={17} color="#f5f6d0" />
        <Halo x={316} y={0.27} r={80} color="#dff0a0" opacity={0.4} />
        <Firs y={0.86} count={15} height={0.5} color="#174438" seed={13} />
        <Ridge y={0.84} swing={3} color="#174438" phase={1} />
        <Firs y={1} dy={4} count={9} height={0.42} color="#0a2420" seed={27} />
        <Fireflies
          x={170}
          y={0.45}
          width={210}
          height={0.35}
          count={9}
          seed={45}
        />
      </>
    ),
  },
  solve: {
    sky: ["#0b2629", "#1d4d40"],
    layers: (
      <>
        <Firs y={0.72} count={20} height={0.4} color="#174438" seed={17} />
        <Ridge y={0.7} swing={2} color="#174438" phase={1} />
        <Fireflies
          x={20}
          y={0.3}
          width={350}
          height={0.3}
          count={8}
          seed={49}
        />
      </>
    ),
    trail: (trail) => (
      <JourneyTrail
        trail={trail}
        roadAt={forestRoad}
        here={(point) => <Lantern {...point} />}
      />
    ),
  },
  result: {
    sky: ["#103a3c", "#357a5c", "#a9cf84"],
    layers: (
      <>
        <Fireflies
          x={20}
          y={0.3}
          width={350}
          height={0.4}
          count={16}
          seed={61}
        />
        <ScoreDisc color="#fbfbdf" glow={{ color: "#eef7b8", opacity: 0.65 }} />
        <Firs y={0.86} count={17} height={0.12} color="#1f5445" seed={53} />
        <Ridge y={0.84} swing={3} color="#1f5445" phase={1} />
        {/* 両側の、背の高い木 */}
        <Stretch>
          <path
            d={
              tallFir(34, 52) +
              tallFir(84, 64) +
              tallFir(312, 61) +
              tallFir(360, 48)
            }
            fill="#0d2f29"
          />
        </Stretch>
      </>
    ),
  },
};

// ゆるく波打つ道
function forestRoad(t: number): RoadPoint {
  return { x: roadX(t), y: 0.64 + 0.03 * Math.sin(2 * Math.PI * t) };
}

function Lantern({ x, y }: RoadPoint) {
  return (
    <>
      <Halo x={x} y={y} r={32} color="#ffdf8a" opacity={0.75} />
      <At x={x} y={y} testId="trail-here">
        <path
          d="M-4-8Q0-15 4-8"
          fill="none"
          stroke="#fff4d0"
          strokeWidth="1.6"
        />
        <rect x="-6" y="-8" width="12" height="15" rx="4" fill="#ffe7a8" />
        <path d="M-6-6H6M-6 5H6" stroke="#7a4a22" strokeWidth="2.4" />
      </At>
    </>
  );
}

// たき火。原点は炎の下の端の真ん中
function Campfire({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <>
      <Halo
        x={x}
        y={y}
        dy={-8 * scale}
        r={62 * scale}
        color="#ff9d4a"
        opacity={0.6}
      />
      <At x={x} y={y} scale={scale}>
        <path
          d="M0-30C16-16 13 0 0 0-13 0-15-13-5-20Q-1-23 0-30Z"
          fill="#f58a45"
        />
        <path d="M1-15C8-8 6 0 0 0-7 0-6-7 1-15Z" fill="#ffe09a" />
        <path
          d="M-16 4L16-1M-16-1L16 4"
          stroke="#5a3424"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </At>
    </>
  );
}

// 蛍。左の上の角を (x, y) とし、横は width、縦は絵の高さに対する割合の height の中に散らす。
// サーバーの HTML に全部入るので、1匹を、真ん中の点から光へ続く1つのグラデーションで描く
function Fireflies({
  x,
  y,
  width,
  height,
  count,
  seed,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  count: number;
  seed: number;
}) {
  const random = seededRandom(seed);
  return Array.from({ length: count }, (_, index) => (
    <div
      key={index}
      style={{
        ...place({
          x: x + random() * width,
          y: y + random() * height,
          r: 10,
        }),
        backgroundImage:
          "radial-gradient(closest-side,#fbffce 17%,#e4f77ac4 21%,transparent)",
      }}
    />
  ));
}

// 背の高い木の形（SVG のパス）。x は真ん中、top は上の端（絵の高さに対する %）。根元の高さと横幅は、どれも同じ
function tallFir(x: number, top: number) {
  const base = 90;
  const middle = (top + base) / 2 - 1;
  return `M${x} ${top}L${x + 13} ${middle}H${x + 8}L${x + 20} ${base}H${x - 20}L${x - 8} ${middle}H${x - 13}Z`;
}
