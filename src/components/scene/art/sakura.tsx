import { ART_WIDTH, At, cqw, Halo, place, Stretch, StretchLine } from "./place";
import { Ridge, ScoreDisc, seededRandom } from "./shapes";
import { JourneyTrail, roadX, type RoadPoint } from "./trail";
import type { ThemeArt } from "./types";

// 桜の川。夕方の桜の木（home）、桜の枝（setup）、舟の進む川（solve）、満開の桜（result）
export const sakura: ThemeArt = {
  home: {
    sky: ["#5a2c5c", "#b85f8a", "#f8c4c8"],
    layers: (
      <>
        <Ridge y={0.68} swing={10} color="#9b4f80" phase={1} />
        <CherryTree x={318} y={0.84} scale={1.35} seed={13} />
        <CherryTree x={222} y={0.8} scale={0.75} seed={29} />
        <Ridge y={0.82} swing={3} color="#6b3566" phase={3} />
        <Ridge y={0.9} swing={2} color="#4f2853" phase={1} />
        <Petals count={22} seed={51} />
      </>
    ),
  },
  setup: {
    sky: ["#4f2858", "#a85684"],
    layers: (
      <>
        <Stretch>
          {/* 右の端から伸びる枝 */}
          <StretchLine d="M400 42Q320 36 220 50" color="#3d1c38" width={7} />
          <StretchLine d="M318 40Q300 45 282 60" color="#3d1c38" width={4} />
        </Stretch>
        <Blossoms x={350} y={0.45} rx={44} ry={18} count={46} seed={3} />
        <Blossoms x={276} y={0.37} rx={36} ry={15} count={34} seed={7} />
        <Blossoms x={290} y={0.58} rx={20} ry={14} count={20} seed={11} />
        <Blossoms x={222} y={0.52} rx={18} ry={11} count={16} seed={17} />
        <Petals count={20} seed={61} />
      </>
    ),
  },
  solve: {
    sky: ["#3a2048", "#7d4472"],
    layers: (
      <>
        <Blossoms x={195} y={0} dy={-4} rx={80} ry={15} count={60} seed={71} />
        {/* 川 */}
        <At y={0.52}>
          <rect width={ART_WIDTH} height="9999" fill="#51305f" />
        </At>
        <Petals count={18} seed={77} />
      </>
    ),
    trail: (trail) => (
      <JourneyTrail
        trail={trail}
        roadAt={sakuraRoad}
        here={(point) => <Boat {...point} />}
      />
    ),
  },
  result: {
    sky: ["#4a2656", "#a45284", "#f0a9b8"],
    layers: (
      <>
        <ScoreDisc color="#fff5ea" glow={{ color: "#ffe3d8", opacity: 0.6 }}>
          <CherryTree x={40} y={0.92} scale={1.25} seed={83} />
          <CherryTree x={352} y={0.92} scale={1.35} seed={89} />
          <Ridge y={0.88} swing={3} color="#6b3566" phase={3} />
          <Petals count={26} seed={91} />
        </ScoreDisc>
      </>
    ),
  },
};

// ゆるく波打つ川の道
function sakuraRoad(t: number): RoadPoint {
  return { x: roadX(t), y: 0.62 + 0.03 * Math.sin(3 * Math.PI * t) };
}

// 明かりをともした舟
function Boat({ x, y }: RoadPoint) {
  return (
    <>
      <Halo x={x + 8} y={y} dy={-10} r={28} color="#ffd27a" opacity={0.7} />
      <At x={x} y={y} testId="trail-here">
        <path d="M-20-3Q0 9 20-3L15 5H-15Z" fill="#3a1b38" />
        <path d="M8 0V-17" stroke="#3a1b38" strokeWidth="1.8" />
        <rect x="4" y="-17" width="8" height="10" rx="3" fill="#ffd98a" />
      </At>
    </>
  );
}

// 桜の木。y は根元の高さ。花の丸の大きさは木の大きさで変えず、数を変える
function CherryTree({
  x,
  y,
  scale,
  seed,
}: {
  x: number;
  y: number;
  scale: number;
  seed: number;
}) {
  return (
    <>
      <At x={x} y={y} scale={scale}>
        <path
          d="M-5 0Q-1-24-12-44M0 0Q2-24 14-46"
          fill="none"
          stroke="#4a2440"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </At>
      <Blossoms
        x={x}
        y={y}
        dy={-56 * scale}
        rx={36 * scale}
        ry={23 * scale}
        count={Math.round(70 * scale)}
        seed={seed}
      />
    </>
  );
}

const BLOSSOM_COLORS = ["#f090b0", "#f9b4ca", "#ffd9e4"];
const BLOSSOMS_PER_PATH = 5;

// 花のかたまり。(x, y) を真ん中とする楕円の中に、丸を count 個散らす。
// 丸が多く、サーバーの HTML に全部入るので、短く書く。同じ色と大きさの5個ずつを1本の線にまとめ、
// 丸は、端の丸い、長さがほぼ 0 の線で描く
function Blossoms({
  x,
  y,
  dy,
  rx,
  ry,
  count,
  seed,
}: {
  x: number;
  y: number;
  dy?: number;
  rx: number;
  ry: number;
  count: number;
  seed: number;
}) {
  const random = seededRandom(seed);
  const paths = Array.from(
    { length: Math.ceil(count / BLOSSOMS_PER_PATH) },
    (_, index) => {
      const length = Math.min(
        BLOSSOMS_PER_PATH,
        count - index * BLOSSOMS_PER_PATH,
      );
      const dots = Array.from({ length }, () => {
        const angle = random() * 2 * Math.PI;
        // 平方根にするのは、真ん中に集まらないようにするため
        const distance = Math.sqrt(random());
        const cx = Math.round(rx * distance * Math.cos(angle));
        const cy = Math.round(ry * distance * Math.sin(angle));
        return `M${cx} ${cy}h.01`;
      });
      return { d: dots.join(""), width: Math.round(8 + random() * 12) };
    },
  );
  return (
    <At x={x} y={y} dy={dy}>
      <g strokeLinecap="round">
        {paths.map(({ d, width }, index) => (
          <path
            key={index}
            d={d}
            stroke={BLOSSOM_COLORS[index % BLOSSOM_COLORS.length]}
            strokeWidth={width}
          />
        ))}
      </g>
    </At>
  );
}

// 絵の全体に散る花びら
function Petals({ count, seed }: { count: number; seed: number }) {
  const random = seededRandom(seed);
  return Array.from({ length: count }, (_, index) => (
    <div
      key={index}
      className="rounded-full"
      style={{
        ...place({ x: random() * ART_WIDTH, y: random(), r: 3.4 }),
        height: cqw(3.8),
        rotate: `${Math.round(random() * 180)}deg`,
        backgroundColor: "#ffd0de",
        opacity: 0.85,
      }}
    />
  ));
}
