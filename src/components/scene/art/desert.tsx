import { At, Disc, fadeOnShrink, Halo, StretchBelow } from "./place";
import { Dots, Ridge, ScoreDisc } from "./shapes";
import { JourneyTrail, roadX, type RoadPoint } from "./trail";
import type { ThemeArt } from "./types";

// 砂漠の気球。夕日の砂丘（home）、岩山（setup）、気球の飛ぶ夜明け前（solve）、朝日のオアシス（result）
export const desert: ThemeArt = {
  home: {
    sky: ["#0f4d5a", "#3f948f", "#f6d99c"],
    layers: (
      <>
        <Disc x={286} y={0.46} r={28} color="#fff0c0" />
        <Ridge y={0.64} swing={12} color="#e0905a" phase={0.6} />
        <Ridge y={0.75} swing={12} color="#c4643f" phase={2.4} />
        <Cactus x={330} y={0.84} scale={0.9} />
        <Ridge y={0.86} swing={8} color="#8f3f33" phase={4} />
      </>
    ),
  },
  setup: {
    sky: ["#114b5a", "#3d8d8b", "#efcf96"],
    layers: (
      <>
        <Mesa x={150} y={0.52} width={130} color="#d98352" stripe="#eaa06a" />
        <Mesa x={250} y={0.38} width={160} color="#b9583c" stripe="#d3754e" />
        <Ridge y={0.86} swing={6} color="#8f3f33" phase={3} />
      </>
    ),
  },
  solve: {
    sky: ["#0b3547", "#2b6d76"],
    layers: (
      <>
        <Dots count={30} band={0.6} seed={33} />
        <Ridge y={0.76} swing={7} color="#7d3f3c" phase={1} />
        <Ridge y={0.86} swing={6} color="#5b2b31" phase={3} />
      </>
    ),
    trail: (trail) => (
      <JourneyTrail
        trail={trail}
        roadAt={desertRoad}
        here={(point) => <Balloon {...point} />}
      />
    ),
  },
  result: {
    sky: ["#12566a", "#eba36c", "#ffe2a6"],
    layers: (
      <>
        <ScoreDisc color="#fff6d8" glow={{ color: "#fff0c4", opacity: 0.8 }} />
        <Ridge y={0.76} swing={10} color="#d07a4c" phase={1} />
        <Palm x={58} y={0.9} scale={1.35} color="#174f49" />
        <Palm x={336} y={0.9} scale={1.15} color="#174f49" />
        <Palm x={302} y={0.9} scale={0.8} color="#1f6158" />
        <Ridge y={0.87} swing={3} color="#a34d38" phase={2} />
        <At x={195} y={0.93}>
          <ellipse rx="150" ry="8" fill="#5cc3bd" />
        </At>
      </>
    ),
  },
};

// 気球の道。真ん中がいちばん高い
function desertRoad(t: number): RoadPoint {
  return { x: roadX(t), y: 0.64 - 0.16 * Math.sin(Math.PI * t) };
}

function Balloon({ x, y }: RoadPoint) {
  return (
    <>
      <Halo x={x} y={y} dy={-8} r={28} color="#ffe2a0" opacity={0.4} />
      <At x={x} y={y} testId="trail-here">
        <path d="M0-22C-15-22-13-6-3.5 0H3.5C13-6 15-22 0-22Z" fill="#f2694b" />
        <path
          d="M0-22C-6-20-5-6-1.6 0H1.6C5-6 6-20 0-22Z"
          fill="#ffd98a"
          style={{ opacity: fadeOnShrink(0.3) }}
        />
        <rect x="-3" y="3" width="6" height="5" rx="1" fill="#5b2a22" />
      </At>
    </>
  );
}

function Cactus({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <At x={x} y={y} scale={scale}>
      <path
        d="M0 0V-40M0-14H-11V-27M0-20H11V-34"
        fill="none"
        stroke="#1f5b50"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </At>
  );
}

// 上の平らな岩山。x は裾の左の端、y は上の端、width は裾の幅
function Mesa({
  x,
  y,
  width,
  color,
  stripe,
}: {
  x: number;
  y: number;
  width: number;
  color: string;
  stripe: string;
}) {
  const at = (ratio: number) => (x + ratio * width).toFixed(1);
  return (
    <>
      {/* 上の 14 だけは形を崩さず、その下の斜面を、絵の下の端まで伸ばす */}
      <StretchBelow y={y} dy={14}>
        <path
          d={`M${at(0.12)} 0H${at(0.85)}L${at(1)} 100H${at(0)}Z`}
          fill={color}
        />
      </StretchBelow>
      <At y={y}>
        <path
          d={`M${at(0.12)} 14L${at(0.16)} 0H${at(0.8)}L${at(0.85)} 14Z`}
          fill={color}
        />
        <path
          d={`M${at(0.14)} 10H${at(0.82)}L${at(0.85)} 17H${at(0.12)}Z`}
          fill={stripe}
        />
      </At>
    </>
  );
}

// やし。原点は根元
function Palm({
  x,
  y,
  scale,
  color,
}: {
  x: number;
  y: number;
  scale: number;
  color: string;
}) {
  return (
    <At x={x} y={y} scale={scale}>
      <path
        d="M0 0Q6-26 2-50"
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* 幹の先から出る5枚の葉 */}
      <path
        d="M2-50q-17-8-32 10 18-7.6 32-10q-14-26-26-8 14.4 3.2 26 8q-4-34-6-16 2.4 8 6 16q8-28 18-10-12 4.4-18 10q14-10 30 8-19.2-6.4-30-8Z"
        fill={color}
      />
    </At>
  );
}
