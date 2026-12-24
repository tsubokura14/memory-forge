import { type solveTrail, trailPoint } from "@/server/solve/trail";
import {
  ART_WIDTH,
  type ArtName,
  hillPath,
  NIGHT_JOURNEY,
  starsOf,
  TRAIL,
} from "./night-journey";

export type SolveTrail = ReturnType<typeof solveTrail>;

// 絵。大きさを JavaScript で測らず、位置は %、大きさは絵の幅を基準にした cqw で置く。
// 測ってから描くと、開いた瞬間に絵がずれるため。サーバーで組み立てた HTML のまま、どの幅でも最初から正しく出る。
// 絵で伝えることは、上に重ねる文字か読み上げの名前でも伝えるので、絵は読み上げから外す
export function SceneArt({
  art: name,
  trail,
}: {
  art: ArtName;
  // 道の上のしるしと月。night のときだけ渡す
  trail?: SolveTrail;
}) {
  const art = NIGHT_JOURNEY[name];
  return (
    <div
      aria-hidden
      data-scene-art={name}
      style={{ backgroundImage: `linear-gradient(${art.sky.join(", ")})` }}
    >
      {art.stars &&
        starsOf(art.stars).map((star, index) => (
          <Disc key={index} {...star} color="#ffffff" />
        ))}
      {art.disc && (
        <>
          {art.disc.halo && (
            <Halo
              x={art.disc.x / ART_WIDTH}
              y={art.disc.y}
              {...art.disc.halo}
            />
          )}
          <Disc
            x={art.disc.x / ART_WIDTH}
            y={art.disc.y}
            r={art.disc.r}
            color={art.disc.color}
          />
        </>
      )}
      {art.hills.map((hill, index) => (
        <svg
          key={index}
          viewBox={`0 0 ${ART_WIDTH} 100`}
          // 高さの丸めで、山が絵の端まで届かなくなることがあるので、はみ出す側に合わせる
          preserveAspectRatio="xMinYMin slice"
          className="absolute left-0 w-full overflow-visible"
          style={{ top: percent(hill.y), fill: hill.color }}
        >
          <path d={hillPath(index, hill.swing)} />
        </svg>
      ))}
      {trail && <Trail {...trail} />}
    </div>
  );
}

function Trail({ marks, moon }: SolveTrail) {
  return (
    <>
      <svg
        viewBox="0 0 1 1"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        {/* 絵の形に合わせて縦横が別々に伸びるので、点の形と間がゆがまないように、線だけ伸ばさない */}
        <path
          d={ROAD_PATH}
          fill="none"
          stroke={TRAIL.road}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="1 6"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {marks.map(({ index, kind, x, y }) =>
        kind === "correct" ? (
          <div key={index} data-testid="trail-mark" data-kind={kind}>
            <Halo x={x} y={y} {...TRAIL.correctHalo} />
            <svg
              viewBox="-1 -1 2 2"
              className="overflow-visible"
              style={place(x, y, TRAIL.correct.r)}
            >
              <path
                d="M0-1Q.1-.1 1 0 .1.1 0 1-.1.1-1 0-.1-.1 0-1Z"
                fill={TRAIL.correct.color}
                stroke={TRAIL.correct.color}
                strokeWidth="0.2"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        ) : (
          <svg
            key={index}
            data-testid="trail-mark"
            data-kind={kind}
            viewBox="-5 -5 10 10"
            style={place(x, y, (TRAIL.incorrect.r * 5) / 4)}
          >
            <circle
              r="4"
              fill="none"
              stroke={TRAIL.incorrect.color}
              strokeWidth="1.8"
            />
          </svg>
        ),
      )}
      <Halo {...moon} {...TRAIL.moonHalo} />
      <Disc {...moon} {...TRAIL.moon} testId="trail-moon" />
    </>
  );
}

const ROAD_PATH = `M${Array.from({ length: 41 }, (_, i) => {
  const { x, y } = trailPoint(i / 40);
  return `${x.toFixed(4)} ${y.toFixed(4)}`;
}).join("L")}`;

type DiscProps = {
  x: number;
  y: number;
  r: number;
  color: string;
};

function Disc({
  x,
  y,
  r,
  color,
  opacity,
  testId,
}: DiscProps & { opacity?: number; testId?: string }) {
  return (
    <div
      data-testid={testId}
      className="rounded-full"
      style={{ ...place(x, y, r), backgroundColor: color, opacity }}
    />
  );
}

// 丸いもののまわりの光。外へ向かって薄くなる
function Halo({ x, y, r, color }: DiscProps) {
  return (
    <div
      style={{
        ...place(x, y, r),
        backgroundImage: `radial-gradient(closest-side, ${color}, transparent)`,
      }}
    />
  );
}

// 真ん中が (x, y)、半径が r（幅 390 での値）になるように置く
function place(x: number, y: number, r: number): React.CSSProperties {
  const size = `${((r * 2 * 100) / ART_WIDTH).toFixed(3)}cqw`;
  return {
    position: "absolute",
    left: percent(x),
    top: percent(y),
    width: size,
    height: size,
    translate: "-50% -50%",
  };
}

function percent(ratio: number) {
  return `${(ratio * 100).toFixed(2)}%`;
}
