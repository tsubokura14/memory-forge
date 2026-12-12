"use client";

import { useSyncExternalStore } from "react";
import { Segmented } from "@/components/segmented";
import {
  readTheme,
  setTheme,
  subscribeTheme,
  type Theme,
} from "@/components/theme";

const options: { value: Theme; label: string }[] = [
  { value: "system", label: "端末に合わせる" },
  { value: "light", label: "ライト" },
  { value: "dark", label: "ダーク" },
];

// 枠の中の、ラベル「テーマ」と3つ、その下の1行
export function ThemePicker() {
  // サーバーで組み立てるときは端末に覚えた値がわからないので、system にする。
  // 読み終わるまでの一瞬だけ system が選ばれて見えることがあるが、明るさは layout.tsx のスクリプトが先に決めているので、明るさはちらつかない
  const theme = useSyncExternalStore(
    subscribeTheme,
    readTheme,
    () => "system" as const,
  );
  return (
    <div className="flex flex-col gap-2 sm:gap-4">
      {/* スマホの幅では、ラベルをボタンの上に置き、ボタンを枠の幅いっぱいに並べる */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
        <span className="w-20 text-xs text-muted">テーマ</span>
        <Segmented
          label="テーマ"
          options={options}
          value={theme}
          onChange={setTheme}
          fit="text"
        />
      </div>
      <p className="text-xs text-muted">
        この端末に保存します。「端末に合わせる」は OS の設定に従います。
      </p>
    </div>
  );
}
