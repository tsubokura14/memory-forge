import { ART_WIDTH, At, fadeOnShrink } from "./place";
import { Firs, Ridge, ScoreDisc, seededRandom, SnowMountain } from "./shapes";
import { JourneyTrail, roadX, type RoadPoint } from "./trail";
import type { ThemeArt } from "./types";

// 山の旅。森と雪山（home）、雲の浮かぶ峰（setup）、頂上へ登る道（solve）、雲海の朝日（result）
export const mountain: ThemeArt = {
  home: {
    sky: ["#25598c", "#6aa3c8", "#dcebe6"],
    layers: (
      <>
        <SnowMountain
          x={292}
          y={0.3}
          halfWidth={120}
          height={0.5}
          color="#5f86ad"
          snow="#ffffff"
        />
        <SnowMountain
          x={208}
          y={0.44}
          halfWidth={90}
          height={0.4}
          color="#4a7099"
          snow="#f2f8ff"
        />
        <Ridge y={0.76} swing={9} color="#4f8f73" phase={1} />
        <Firs y={0.86} count={15} height={0.17} color="#2f6b5a" seed={5} />
        <Ridge y={0.88} swing={5} color="#245246" phase={3} />
      </>
    ),
  },
  setup: {
    sky: ["#24548a", "#5d93bd", "#b9d6e2"],
    layers: (
      <>
        <SnowMountain
          x={300}
          y={0.3}
          halfWidth={130}
          height={0.7}
          color="#4a719c"
          snow="#ffffff"
        />
        <Cloud x={226} y={0.5} scale={0.8} />
        <Cloud x={340} y={0.66} scale={1.1} />
        <Ridge y={0.82} swing={7} color="#355f86" phase={2} />
      </>
    ),
  },
  solve: {
    sky: ["#173b68", "#3f739f"],
    layers: (
      <>
        <SnowMountain
          x={236}
          y={0.26}
          halfWidth={210}
          height={0.9}
          color="#285583"
          snow="#dcecfa"
          shrunkSnow={0.15}
        />
        <Cloud x={120} y={0.4} scale={0.4} color="#cfe3f2" opacity={0.55} />
      </>
    ),
    trail: (trail) => (
      <JourneyTrail
        trail={trail}
        roadAt={mountainRoad}
        here={(point) => <Flag {...point} />}
      />
    ),
  },
  result: {
    sky: ["#2c66a0", "#e9b98d", "#fff0cf"],
    layers: (
      <>
        <ScoreDisc color="#fffbe8" glow={{ color: "#fff3cf", opacity: 0.8 }} />
        <SnowMountain
          x={70}
          y={0.6}
          halfWidth={70}
          height={0.3}
          color="#6f8fb5"
          snow="#ffffff"
        />
        <SnowMountain
          x={326}
          y={0.55}
          halfWidth={80}
          height={0.35}
          color="#5c7eaa"
          snow="#ffffff"
        />
        <CloudSea y={0.82} size={30} color="#dfe9f5" seed={5} />
        <CloudSea y={0.9} size={34} color="#ffffff" seed={9} />
      </>
    ),
  },
};

// 登っていく道
function mountainRoad(t: number): RoadPoint {
  return { x: roadX(t), y: 0.74 - 0.2 * t };
}

function Flag({ x, y }: RoadPoint) {
  return (
    <At x={x} y={y} testId="trail-here">
      <path
        d="M0 5V-18"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinecap="round"
        style={{ opacity: fadeOnShrink(0.5) }}
      />
      <path d="M1-18L16-12.5 1-7Z" fill="#ff8a5c" />
      <circle cy="4" r="4.5" fill="#ffffff" />
    </At>
  );
}

function Cloud({
  x,
  y,
  scale,
  color = "#ffffff",
  opacity = 0.9,
}: {
  x: number;
  y: number;
  scale: number;
  color?: string;
  opacity?: number;
}) {
  return (
    <At x={x} y={y} scale={scale}>
      {/* 重なるところが濃くならないように、まとめて薄くする */}
      <g fill={color} opacity={opacity}>
        <circle cx="-24" cy="4" r="12" />
        <circle cx="-6" cy="-4" r="18" />
        <circle cx="16" cy="3" r="14" />
        <rect x="-36" y="3" width="66" height="14" rx="7" />
      </g>
    </At>
  );
}

// 雲海。y から下を塗り、上の端に、大きさの違う丸を size ごとに並べる
function CloudSea({
  y,
  size,
  color,
  seed,
}: {
  y: number;
  size: number;
  color: string;
  seed: number;
}) {
  const random = seededRandom(seed);
  const count = Math.ceil(ART_WIDTH / size) + 1;
  return (
    <At y={y}>
      <g fill={color}>
        <rect width={ART_WIDTH} height="9999" />
        {Array.from({ length: count }, (_, index) => (
          <circle
            key={index}
            cx={index * size}
            cy="4"
            r={(size * (0.55 + random() * 0.5)).toFixed(1)}
          />
        ))}
      </g>
    </At>
  );
}
