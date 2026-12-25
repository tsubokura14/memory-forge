import { At, Disc, Halo } from "./place";
import { Dots, ScoreDisc } from "./shapes";
import { JourneyTrail, roadX, type RoadPoint } from "./trail";
import type { ThemeArt } from "./types";

// 星の海。青い星を見下ろす宇宙（home）、月から見る青い星（setup）、ロケットの道（solve）、月に着いたところ（result）
export const space: ThemeArt = {
  home: {
    sky: ["#0d0a2b", "#2a1c5e", "#5b3a94"],
    layers: (
      <>
        <Dots count={80} seed={11} />
        <RingedPlanet x={300} y={0.4} r={30} />
        <Disc x={222} y={0.24} r={7} color="#9fd8ff" />
        <Halo x={195} y={1.15} r={260} color="#7fd0ff" opacity={0.45} />
        <At y={1}>
          <ellipse cx="195" cy="112" rx="360" ry="190" fill="#2b5fa8" />
          <ellipse cx="195" cy="121" rx="360" ry="190" fill="#1d3f82" />
        </At>
      </>
    ),
  },
  setup: {
    sky: ["#0e0b2e", "#33236e"],
    layers: (
      <>
        <Dots count={70} seed={15} />
        <Halo x={320} y={0.42} r={70} color="#8fd3ff" opacity={0.4} />
        <Disc x={320} y={0.42} r={25} color="#5fb4ea" />
        <At x={320} y={0.42}>
          {/* 青い星の雲 */}
          <path
            d="M-21-8q12-9 22 0t20 2M-20 9q14 6 26-1"
            fill="none"
            stroke="#dff6ff"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </At>
        <Moon y={0.76} color="#6d5ba6" crater="#54448c" />
      </>
    ),
  },
  solve: {
    sky: ["#0b0826", "#271a5a"],
    layers: (
      <>
        <Dots count={70} seed={19} />
        <RingedPlanet x={226} y={0.28} dy={2} r={9} />
      </>
    ),
    trail: (trail) => (
      <JourneyTrail
        trail={trail}
        roadAt={spaceRoad}
        here={(point) => <Rocket {...point} />}
      />
    ),
  },
  result: {
    sky: ["#0f0b31", "#3b2a7c", "#7a5ab8"],
    layers: (
      <>
        <Dots count={80} seed={25} />
        <ScoreDisc color="#f4f0ff" glow={{ color: "#c9b8ff", opacity: 0.6 }} />
        <Moon y={0.74} color="#8b78c4" crater="#6d5ba6" />
      </>
    ),
  },
};

// 前の半分で上がり、後ろの半分で下がる道
function spaceRoad(t: number): RoadPoint {
  return { x: roadX(t), y: 0.56 - 0.1 * Math.sin(2 * Math.PI * t) };
}

function Rocket({ x, y }: RoadPoint) {
  return (
    <>
      {/* 噴き出す火の光 */}
      <Halo x={x - 14} y={y} dy={2} r={20} color="#ffb347" opacity={0.8} />
      <At x={x} y={y} testId="trail-here">
        <g transform="rotate(72)">
          <path d="M0-14Q8-4 6 8H-6Q-8-4 0-14Z" fill="#ffffff" />
          <path d="M-6 3L-11 11-5 8ZM6 3L11 11 5 8Z" fill="#ff7a6b" />
          <circle cy="-2" r="2.6" fill="#4b3aa8" />
          <path d="M-3 9L0 18 3 9Z" fill="#ffb347" />
        </g>
      </At>
    </>
  );
}

// 輪のある惑星。半径を 1 として描く
function RingedPlanet({
  x,
  y,
  dy,
  r,
}: {
  x: number;
  y: number;
  dy?: number;
  r: number;
}) {
  return (
    <At x={x} y={y} dy={dy} scale={r}>
      <circle r="1" fill="#f08a6b" />
      <path
        d="M-1-.2Q0 .1 1-.25"
        fill="none"
        stroke="#ffb894"
        strokeWidth=".22"
      />
      <path
        d="M-.96 .05C-2.3 .9 .4 .8 1.1 .02 2.4-.9 1.2-.8 .9-.5"
        fill="none"
        stroke="#ffd9a8"
        strokeWidth=".13"
        strokeLinecap="round"
      />
    </At>
  );
}

// 月面。y はいちばん高いところ
function Moon({
  y,
  color,
  crater,
}: {
  y: number;
  color: string;
  crater: string;
}) {
  return (
    <At y={y}>
      <ellipse cx="195" cy="260" rx="420" ry="260" fill={color} />
      <g fill={crater}>
        <ellipse cx="60" cy="40" rx="20" ry="6" />
        <ellipse cx="150" cy="22" rx="12" ry="3.6" />
        <ellipse cx="250" cy="34" rx="26" ry="7.8" />
        <ellipse cx="340" cy="46" rx="15" ry="4.5" />
      </g>
    </At>
  );
}
