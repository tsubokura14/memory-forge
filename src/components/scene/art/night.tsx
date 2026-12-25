import { At, Disc, Halo } from "./place";
import { Dots, ridgePath, ScoreDisc } from "./shapes";
import { JourneyTrail, roadX, type RoadPoint } from "./trail";
import type { ThemeArt } from "./types";

// 山の、大きい波と細かい波のずれ。奥の山から順に使う
const FAR = [-2.69, -2.29];
const MIDDLE = [-1.1, 0.89];
const NEAR = [0.88, -1.38];

// 一晩の旅。夕暮れ（home）、夜のはじめ（setup）、月の昇る夜空（solve）、朝焼け（result）
export const night: ThemeArt = {
  home: {
    sky: ["#3a2d6b", "#a34f78", "#f59a68"],
    layers: (
      <>
        <Dots count={14} band={0.3} seed={7} opacity={0.75} />
        <Disc x={292} y={0.58} r={34} color="#ffd98f" />
        <Hill y={0.62} swing={14} color="#8a4470" waves={FAR} />
        <Hill y={0.75} swing={11} color="#5a3264" waves={MIDDLE} />
        <Hill y={0.88} swing={7} color="#33224f" waves={NEAR} />
      </>
    ),
  },
  setup: {
    sky: ["#231f52", "#6a3f78", "#c9687a"],
    layers: (
      <>
        <Dots count={34} band={0.6} seed={7} opacity={0.75} />
        <Hill y={0.64} swing={12} color="#5a3a70" waves={FAR} />
        <Hill y={0.84} swing={8} color="#2f2350" waves={MIDDLE} />
      </>
    ),
  },
  solve: {
    sky: ["#11143a", "#2f2a64"],
    layers: <Dots count={46} seed={7} opacity={0.75} />,
    trail: (trail) => (
      <JourneyTrail
        trail={trail}
        roadAt={nightRoad}
        here={(point) => (
          <>
            <Halo {...point} r={30} color="rgb(255 231 179 / 0.7)" core={0} />
            <Disc {...point} r={11} color="#fff0cc" testId="trail-here" />
          </>
        )}
      />
    ),
  },
  result: {
    sky: ["#4a5ba0", "#e8917f", "#ffd99a"],
    layers: (
      <>
        <ScoreDisc
          color="#fff4cf"
          glow={{ color: "rgb(255 243 196 / 0.85)", core: 0 }}
        />
        <Hill y={0.76} swing={12} color="#c9788a" waves={FAR} />
        <Hill y={0.88} swing={9} color="#8a5a8c" waves={MIDDLE} />
      </>
    ),
  },
};

// 月の道。真ん中がいちばん高い
export function nightRoad(t: number): RoadPoint {
  return { x: roadX(t), y: 0.78 - 0.42 * Math.sin(Math.PI * t) };
}

// 山。共通の Ridge を使わないのは、波の細かさとずれが、ほかのテーマの決め方で表せないため
function Hill({
  y,
  swing,
  color,
  waves: [large, small],
}: {
  y: number;
  swing: number;
  color: string;
  waves: number[];
}) {
  const path = ridgePath(
    5,
    (x) =>
      swing * (Math.sin(0.028 * x + large) + 0.45 * Math.sin(0.07 * x + small)),
  );
  return (
    <At y={y}>
      <path d={path} fill={color} />
    </At>
  );
}
