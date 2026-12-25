import type { SolveTrail } from "@/server/solve/trail";

// 場面。画面の種類との対応は scene-layout.tsx
export type SceneName = "home" | "setup" | "solve" | "result";

export type Art = {
  // 上から下へのグラデーション。色の間は同じ幅
  sky: string[];
  // 空の上に、奥から手前の順に並べる層。place.tsx の置き方（At・Stretch・StretchBelow・Upright・Disc・Halo など）で置く
  layers: React.ReactNode;
};

// 1つのテーマの絵。色は、その絵だけのものなので、トークンにせず絵のファイルに書く
export type ThemeArt = Record<Exclude<SceneName, "solve">, Art> & {
  solve: Art & {
    // 層の上に描く、道・しるし・今いる場所。多くのテーマは JourneyTrail（trail.tsx）で足りる
    trail: (trail: SolveTrail) => React.ReactNode;
  };
};
