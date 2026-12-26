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
  // サーバーで組み立てるときは、端末に覚えた値がわからない。違うものが選ばれて見えないように、読み終わるまではどれにも印を付けない
  const brightness = useSyncExternalStore<Brightness | null>(
    subscribeBrightness,
    readBrightness,
    () => null,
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
