import { At, Disc, Halo, Stretch, StretchLine } from "./place";
import { Dots, Ridge, ScoreDisc, Yacht } from "./shapes";
import { JourneyTrail, roadX, type RoadPoint } from "./trail";
import type { ThemeArt } from "./types";

// 波の細かさ。山や丘より細かくする
const WAVE = 1.5;

// 海の旅。夕日の海（home）、海の中（setup）、潜水艦の進む深い海（solve）、朝日の海（result）
export const sea: ThemeArt = {
  home: {
    sky: ["#0f4c69", "#3c93a5", "#f7d9a6"],
    layers: (
      <>
        <Disc x={300} y={0.6} r={30} color="#fff0c2" />
        <Ridge y={0.66} swing={3} color="#2f8ea0" phase={1} detail={WAVE} />
        <Yacht x={262} y={0.72} scale={0.95} />
        <Ridge y={0.77} swing={4} color="#1c7389" phase={3} detail={WAVE} />
        <Ridge y={0.88} swing={4} color="#0f566f" phase={5} detail={WAVE} />
      </>
    ),
  },
  setup: {
    sky: ["#11708a", "#0f5a78", "#0a3d59"],
    layers: (
      <>
        <Stretch>
          {/* 水の中に差す光 */}
          <path
            d="M60 0H100L110 100H40ZM150 0H184L254 100H190ZM250 0H296L356 100H280ZM340 0H370L480 100H420Z"
            fill="#e8fff6"
            opacity="0.1"
          />
        </Stretch>
        <Fish x={240} y={0.42} scale={1} />
        <Fish x={268} y={0.52} scale={0.8} />
        <Fish x={286} y={0.4} scale={0.9} />
        <Fish x={312} y={0.54} scale={1.1} />
        <Fish x={336} y={0.44} scale={0.8} />
        <Stretch>
          <Seaweed x={330} height={0.4} color="#0a5560" />
          <Seaweed x={356} height={0.55} color="#07434f" />
          <Seaweed x={306} height={0.28} color="#07434f" />
        </Stretch>
        <Ridge y={0.88} swing={5} color="#062e42" phase={2} />
      </>
    ),
  },
  solve: {
    sky: ["#0b3a56", "#051a30"],
    layers: (
      <>
        <Dots count={30} seed={21} color="#bff0ff" opacity={0.6} />
        <Jellyfish x={300} y={0.42} dy={14} scale={0.8} color="#ff9fc0" />
        <Jellyfish x={232} y={0.66} scale={0.55} color="#a9b8ff" />
      </>
    ),
    trail: (trail) => (
      <JourneyTrail
        trail={trail}
        roadAt={seaRoad}
        here={(point) => <Submarine {...point} />}
      />
    ),
  },
  result: {
    sky: ["#14607d", "#4fb0b4", "#ffe2ac"],
    layers: (
      <>
        <ScoreDisc color="#fff6d6" glow={{ color: "#fff2c0", opacity: 0.8 }} />
        <Ridge y={0.76} swing={4} color="#3a9dab" phase={1} detail={WAVE} />
        <Ridge y={0.84} swing={5} color="#1f7b90" phase={3} detail={WAVE} />
        <Ridge y={0.93} swing={4} color="#125a74" phase={5} detail={WAVE} />
      </>
    ),
  },
};

// 潜水艦の道。真ん中がいちばん深い
function seaRoad(t: number): RoadPoint {
  return { x: roadX(t), y: 0.5 + 0.14 * Math.sin(Math.PI * t) };
}

function Submarine({ x, y }: RoadPoint) {
  return (
    <>
      <Halo x={x + 6} y={y} r={30} color="#ffe08a" opacity={0.55} />
      <At x={x} y={y} testId="trail-here">
        <rect x="-13" y="-7" width="26" height="14" rx="7" fill="#ffc94f" />
        <rect x="-5" y="-12" width="8" height="6" rx="2" fill="#ffc94f" />
        <circle cx="5" r="3.6" fill="#0d4058" />
        <path d="M-13 0l-6-5v10Z" fill="#e89b2f" />
      </At>
    </>
  );
}

function Fish({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <At x={x} y={y} scale={scale}>
      <path d="M-10 0Q0-8 10 0 0 8-10 0ZM8 0L16-5V5Z" fill="#ffcf7d" />
    </At>
  );
}

// 絵の下の端から、左右に5回揺れて伸びる海藻。height は絵の高さに対する割合
function Seaweed({
  x,
  height,
  color,
}: {
  x: number;
  height: number;
  color: string;
}) {
  const step = height * 20;
  const bends = [12, -12, 12, -12, 12].map(
    (bend) => `q${bend} ${(-step / 2).toFixed(2)} 0 ${(-step).toFixed(2)}`,
  );
  return (
    <StretchLine d={`M${x} 100${bends.join("")}`} color={color} width={7} />
  );
}

function Jellyfish({
  x,
  y,
  dy,
  scale,
  color,
}: {
  x: number;
  y: number;
  dy?: number;
  scale: number;
  color: string;
}) {
  return (
    <>
      <Halo x={x} y={y} dy={dy} r={34 * scale} color={color} opacity={0.4} />
      <At x={x} y={y} dy={dy} scale={scale}>
        <path
          d="M-12 2A12 12 0 0 1 12 2Q6-1 4 2 0-1-4 2-8-1-12 2Z"
          fill={color}
        />
        <path
          d="M-7 4q-3 7 0 13M0 4q3 8 0 16M7 4q3 7 0 13"
          fill="none"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.8"
        />
      </At>
    </>
  );
}
