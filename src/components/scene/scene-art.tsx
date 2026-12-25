import type { SceneTheme } from "@/components/scene-theme";
import type { SolveTrail } from "@/server/solve/trail";
import { artOf } from "./art";
import type { SceneName } from "./art/types";

// 1つのテーマの、1つの場面の絵。大きさを JavaScript で測らず、位置は %、大きさは絵の幅を基準にした cqw で置く（art/place.tsx）。
// 測ってから描くと、開いた瞬間に絵がずれるため。サーバーで組み立てた HTML のまま、どの幅でも最初から正しく出る。
// 絵で伝えることは、上に重ねる文字か読み上げの名前でも伝えるので、絵は読み上げから外す
export function SceneArt({
  theme,
  scene,
  trail,
}: {
  theme: SceneTheme;
  scene: SceneName;
  // 道の上のしるしと今いる場所。solve のときだけ渡す
  trail?: SolveTrail;
}) {
  const themeArt = artOf(theme);
  const { sky, layers } = themeArt[scene];
  return (
    <div
      aria-hidden
      data-scene-art={scene}
      style={{ backgroundImage: `linear-gradient(${sky.join(", ")})` }}
    >
      {layers}
      {trail && themeArt.solve.trail(trail)}
    </div>
  );
}
