"use client";

import { useLayoutEffect, useReducer, useSyncExternalStore } from "react";
import {
  readSceneTheme,
  type SceneTheme,
  sceneThemes,
  subscribeSceneTheme,
} from "@/components/scene-theme";
import type { SolveTrail } from "@/server/solve/trail";
import type { SceneName } from "./art/types";
import { SceneArt } from "./scene-art";

const allThemes = sceneThemes.map(({ value }) => value);

// 選んでいるテーマの絵。サーバーと、動き出す最初の描画では、どのテーマかわからないので全部の絵を出し、
// scene.css が data-scene-theme と同じものだけを見せる（docs/design.md の「テーマと明るさ」）
export function ThemedArt({
  scene,
  trail,
}: {
  scene: SceneName;
  trail?: SolveTrail;
}) {
  const theme = useSyncExternalStore<SceneTheme | null>(
    subscribeSceneTheme,
    readSceneTheme,
    () => null,
  );

  // 描く前に、今のテーマの絵に合わせる。動き出したときのほか、隠れて残っていた画面に戻ったときも動く。
  // useSyncExternalStore だけだと、隠れている間に変わったテーマに合わせるのは描いたあとになり、絵が一瞬なくなる
  const [, redraw] = useReducer((count: number) => count + 1, 0);
  useLayoutEffect(() => {
    if (theme !== readSceneTheme()) redraw();
  }, [theme]);

  // 印を data-scene-theme という名前にすると、tokens.css のテーマの色がこの要素にも当たる
  return (theme ? [theme] : allThemes).map((name) => (
    <div key={name} data-art-theme={name}>
      <SceneArt theme={name} scene={scene} trail={trail} />
    </div>
  ));
}
