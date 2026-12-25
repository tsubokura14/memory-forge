import { lanternSlots, type SolveTrail } from "@/server/solve/trail";
import { At, Disc, Halo, Stretch, StretchLine } from "./place";
import { Dots, Firs, Ridge, ScoreDisc } from "./shapes";
import { roadX, type RoadPoint } from "./trail";
import type { ThemeArt } from "./types";

// 祭りの夜。屋台の並ぶ夕暮れ（home）、鳥居（setup）、ちょうちんを灯していくひも（solve）、花火（result）
export const festival: ThemeArt = {
  home: {
    sky: ["#33123a", "#8a2f4c", "#f08a52"],
    layers: (
      <>
        <Ridge y={0.62} swing={10} color="#6a2746" phase={1} />
        <Stall x={150} y={0.8} color="#d1402f" />
        <Stall x={236} y={0.8} color="#e39a2e" />
        <Stall x={322} y={0.8} color="#d1402f" />
        <Ridge y={0.8} swing={1} color="#3a1430" phase={1} />
        <LanternRow />
      </>
    ),
  },
  setup: {
    sky: ["#2e1036", "#7a2a49", "#c9583f"],
    layers: (
      <>
        <Dots count={20} band={0.5} seed={17} />
        <Firs y={0.84} count={13} height={0.3} color="#4a1a38" seed={19} />
        <Torii x={306} y={0.82} scale={1.05} />
        <Ridge y={0.8} swing={3} color="#35122c" phase={1} />
        <Lantern x={248} y={0.64} scale={0.9} />
        <Lantern x={364} y={0.64} scale={0.9} />
      </>
    ),
  },
  solve: {
    sky: ["#220c30", "#64234a"],
    layers: <Dots count={30} seed={58} color="#ffd9b0" opacity={0.5} />,
    trail: (trail) => <LanternRope trail={trail} />,
  },
  result: {
    sky: ["#2b1038", "#7c2c52", "#e07a52"],
    layers: (
      <>
        <Dots count={30} band={0.6} seed={35} />
        <Firework x={66} y={0.42} r={34} color="#ffb45a" />
        <Firework x={330} y={0.38} r={38} color="#ff8fa0" />
        <Firework x={300} y={0.62} r={20} color="#ffe08a" />
        <ScoreDisc color="#fff4dc" glow={{ color: "#ffd9a0", opacity: 0.6 }} />
        <Ridge y={0.78} swing={6} color="#5a2142" phase={1} />
        <Torii x={54} y={0.86} scale={0.7} />
        <Lantern x={110} y={0.74} scale={0.8} />
        <Lantern x={284} y={0.76} scale={0.8} />
        <Lantern x={336} y={0.73} scale={0.9} />
        <Ridge y={0.86} swing={2} color="#35122c" phase={3} />
      </>
    ),
  },
};

// 真ん中が下がるひも
function festivalRoad(t: number): RoadPoint {
  return { x: roadX(t), y: 0.44 + 0.08 * Math.sin(Math.PI * t) };
}

// ひもの形（SVG のパス）。道の外は、絵の端まで伸ばす
const ROPE = Array.from({ length: 31 }, (_, i) => {
  const { x, y } = festivalRoad(i / 30);
  return `L${x.toFixed(1)} ${(y * 100).toFixed(2)}`;
}).join("");

// ひもに並ぶちょうちん。大きいちょうちんが、今いる場所
function LanternRope({ trail }: { trail: SolveTrail }) {
  return (
    <>
      <Stretch>
        <StretchLine
          d={`M0 42${ROPE}L390 42`}
          color="rgb(201 138 106 / 0.7)"
          width={1.4}
        />
      </Stretch>
      {lanternSlots(trail).map(({ t, kind }) =>
        kind === "ahead" ? (
          <Disc
            key={t}
            {...festivalRoad(t)}
            r={2.6}
            color="#c98a6a"
            opacity={0.8}
          />
        ) : (
          <Lantern
            key={t}
            {...festivalRoad(t)}
            dy={8}
            scale={0.8}
            lit={kind === "lit"}
          />
        ),
      )}
      <Lantern
        {...festivalRoad(trail.here)}
        dy={12}
        scale={1.25}
        testId="trail-here"
      />
    </>
  );
}

// ホームの、たるんだひもに並ぶ6つのちょうちん。
// たるみは決まった長さなので、ひもの両端の高さの差も決まった長さにして、1つの形で描く。
// たるみのほうを絵の高さの割合にすると、縦長の絵で、ひもが深く垂れてしまう
function LanternRow() {
  const y = 0.22;
  const pointAt = (t: number) => ({
    x: 186 + 214 * t,
    dy: 11.2 * (t - 0.5) + 26 * Math.sin(Math.PI * t),
  });
  const rope = Array.from({ length: 25 }, (_, i) => {
    const { x, dy } = pointAt(i / 24);
    return `${x.toFixed(1)} ${dy.toFixed(1)}`;
  });
  return (
    <>
      <At y={y}>
        <path
          d={`M${rope.join("L")}`}
          fill="none"
          stroke="#2c1027"
          strokeWidth="1.6"
        />
      </At>
      {Array.from({ length: 6 }, (_, i) => {
        const { x, dy } = pointAt((i + 0.5) / 6);
        return (
          <Lantern
            key={i}
            x={Number(x.toFixed(2))}
            y={y}
            dy={dy + 9}
            scale={1}
          />
        );
      })}
    </>
  );
}

// ちょうちん。原点は真ん中
function Lantern({
  x,
  y,
  dy,
  scale,
  lit = true,
  testId,
}: RoadPoint & {
  dy?: number;
  scale: number;
  lit?: boolean;
  testId?: string;
}) {
  return (
    <>
      {lit && (
        <Halo
          x={x}
          y={y}
          dy={dy}
          r={24 * scale}
          color="#ffb45a"
          opacity={0.6}
        />
      )}
      <At x={x} y={y} dy={dy} scale={scale} testId={testId}>
        <rect
          x="-6"
          y="-8"
          width="12"
          height="16"
          rx="5.5"
          fill={lit ? "#ff7a45" : "#6a2f46"}
        />
        <path
          d="M-5.6-2.6H5.6M-5.6 2.6H5.6"
          stroke={lit ? "#ffd27a" : "#8c4a60"}
          strokeWidth="1.2"
        />
        <path
          d="M-3.4-8.4H3.4M-3.4 8.4H3.4"
          stroke="#2c1027"
          strokeWidth="2.4"
        />
      </At>
    </>
  );
}

// 屋台。x は左の端、y は地面の高さ。屋根の布は、色と白を交互に6枚
function Stall({ x, y, color }: { x: number; y: number; color: string }) {
  const cloth = (first: number) =>
    [first, first + 2, first + 4]
      .map(
        (index) =>
          `M${(index * 12.33).toFixed(2)}-42h12.33v11a6.17 5 0 0 1-12.33 0Z`,
      )
      .join("");
  return (
    <At x={x} y={y}>
      <path d="M4-32H70V0H4Z" fill="#ffc870" />
      <path d="M4-13H70V0H4Z" fill="#4a1a35" />
      <path d={cloth(0)} fill={color} />
      <path d={cloth(1)} fill="#fff0dc" />
    </At>
  );
}

// 鳥居。原点は足元の真ん中
function Torii({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <At x={x} y={y} scale={scale}>
      <path d="M-28 0L-24-62M28 0L24-62" stroke="#d1402f" strokeWidth="7" />
      <path d="M-34-46H34" stroke="#d1402f" strokeWidth="5" />
      <path d="M-44-72Q0-62 44-72L41-62Q0-54-41-62Z" fill="#d1402f" />
      <path
        d="M-45-74Q0-64 45-74"
        fill="none"
        stroke="#2c1027"
        strokeWidth="4"
      />
    </At>
  );
}

const RAYS = 14;

// 花火。14 本の筋と、その先の点
function Firework({
  x,
  y,
  r,
  color,
}: {
  x: number;
  y: number;
  r: number;
  color: string;
}) {
  const pointsAt = (radius: number) =>
    Array.from({ length: RAYS }, (_, index) => {
      const angle = (index * 2 * Math.PI) / RAYS;
      return `${(radius * Math.cos(angle)).toFixed(1)} ${(radius * Math.sin(angle)).toFixed(1)}`;
    });
  const inner = pointsAt(0.35 * r);
  const outer = pointsAt(0.8 * r);
  return (
    <>
      <Halo x={x} y={y} r={1.2 * r} color={color} opacity={0.3} />
      <At x={x} y={y}>
        <g strokeLinecap="round">
          <path
            d={inner.map((start, i) => `M${start}L${outer[i]}`).join("")}
            stroke={color}
            strokeWidth="2"
          />
          {/* 点は、端の丸い、長さがほぼ 0 の線で描く */}
          <path
            d={pointsAt(r)
              .map((point) => `M${point}h.01`)
              .join("")}
            stroke="#fff3d0"
            strokeWidth="3.6"
          />
        </g>
      </At>
    </>
  );
}
