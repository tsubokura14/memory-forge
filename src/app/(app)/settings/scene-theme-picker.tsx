"use client";

import { useSyncExternalStore } from "react";
import { Icon } from "@/components/icons";
import { SceneArt } from "@/components/scene/scene-art";
import {
  readSceneTheme,
  type SceneTheme,
  sceneThemes,
  setSceneTheme,
  subscribeSceneTheme,
} from "@/components/scene-theme";

// テーマを、ホームの絵の見本から1つ選ぶ
export function SceneThemePicker() {
  // サーバーで組み立てるときは、選んだテーマがわからない。違うテーマに印が付いて見えないように、読み終わるまではどれにも印を付けない
  const selected = useSyncExternalStore<SceneTheme | null>(
    subscribeSceneTheme,
    readSceneTheme,
    () => null,
  );
  return (
    <div
      role="radiogroup"
      aria-label="テーマ"
      className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 lg:grid-cols-5"
    >
      {sceneThemes.map(({ value, label }) => {
        const checked = value === selected;
        return (
          // フォーカスの枠は、選んでいるものの枠（外へ 6px）と重ならないように、その外側に出す
          <label
            key={value}
            className="relative rounded-md outline-offset-8 outline-mark has-focus-visible:outline-2"
          >
            {/* 矢印キーと読み上げをブラウザに任せるため、ブラウザの radio を、見えなくして全体に重ねる */}
            <input
              type="radio"
              name="scene-theme"
              value={value}
              checked={checked}
              onChange={() => setSceneTheme(value)}
              className="absolute inset-0 z-10 size-full cursor-pointer opacity-0"
            />
            <span
              data-art-preview
              className={`relative block aspect-390/230 overflow-hidden rounded-md ${checked ? "ring-3 ring-mark ring-offset-3 ring-offset-bg" : ""}`}
            >
              <SceneArt theme={value} scene="home" />
              {checked && (
                <span className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-bg text-text">
                  <Icon name="check" />
                </span>
              )}
            </span>
            <span
              className={`mt-2 block text-sm ${checked ? "font-bold" : "text-muted"}`}
            >
              {label}
            </span>
          </label>
        );
      })}
    </div>
  );
}
