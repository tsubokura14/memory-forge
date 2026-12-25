"use client";

import { useSyncExternalStore } from "react";
import { Segmented } from "@/components/segmented";
import {
  readBrightness,
  setBrightness,
  subscribeBrightness,
  type Brightness,
} from "@/components/brightness";

const options: { value: Brightness; label: string }[] = [
  { value: "system", label: "端末に合わせる" },
  { value: "light", label: "ライト" },
  { value: "dark", label: "ダーク" },
];

// 明るさの3つ。スマホの幅では、紙の幅いっぱいに並べる
export function BrightnessPicker() {
  // サーバーで組み立てるときは端末に覚えた値がわからないので、system にする。
  // 読み終わるまでの一瞬だけ system が選ばれて見えることがあるが、明るさは layout.tsx のスクリプトが先に決めているので、明るさはちらつかない
  const brightness = useSyncExternalStore(
    subscribeBrightness,
    readBrightness,
    () => "system" as const,
  );
  return (
    <div className="max-w-md">
      <Segmented
        label="明るさ"
        options={options}
        value={brightness}
        onChange={setBrightness}
        fit="text"
      />
    </div>
  );
}
