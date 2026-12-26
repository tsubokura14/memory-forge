import { type ReactNode, useId, useLayoutEffect, useRef } from "react";

// 一覧から1つ選ぶもの。丸の付いた行を並べ、選んでいる行に地を敷く。解く準備の Topic で使う。
// description は名前の下に、aside は行の右に出す。
// 行の地は、中身の左右の端をほかのものとそろえるために、12px ずつ外へ出す。
// スマホの幅では、一覧を画面の残りの高さに収め、中を送れるようにする。
// 前提：高さの決まった縦並び（flex）のすぐ中に置く（解く準備の main.tsx と setup-form.tsx）。
// 高さ0から伸ばし、中身の高さで止める。中身の高さから縮める形にすると、外側の min-height が全行分の高さになり、ページが縦に長くなる。
// min-h-24 は、注意書きが折り返し、帯が出ても 375×553 に収まる高さ。
// 行の relative は、行の中の radio と sr-only（どちらも absolute）を、送る箱の中に収めるためでもある。ないと、隠れている行の分だけページが縦に長くなる。
// 矢印キーと読み上げをブラウザに任せる作りと、name を組ごとに変える理由は segmented.tsx
export function RadioList<T>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: {
    value: T;
    label: string;
    strong?: boolean;
    description?: ReactNode;
    aside?: ReactNode;
  }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const name = useId();
  const list = useRef<HTMLDivElement>(null);
  // キーボードで選んだ行を、見えるところまで送る。ブラウザも送るが、選んだあとに注意書きが出て一覧が縮むと、また隠れるため。
  // 押して選んだときは、押した行が動かないように送らない
  useLayoutEffect(() => {
    list.current
      ?.querySelector("input:checked:focus-visible")
      ?.scrollIntoView({ block: "nearest" });
  }, [value]);
  return (
    <div
      ref={list}
      role="radiogroup"
      aria-label={label}
      className="-mx-3 flex flex-col max-sm:h-0 max-sm:max-h-max max-sm:min-h-24 max-sm:grow max-sm:overflow-y-auto"
    >
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <label
            key={option.label}
            className={`relative flex shrink-0 items-center gap-3 rounded-md px-3 py-2 text-sm -outline-offset-2 outline-mark has-focus-visible:outline-2 ${checked ? "bg-accent-soft" : "hover:bg-surface"}`}
          >
            {/* scroll-mb は、広い幅で、下に固定した「解きはじめる」（setup-form.tsx）の後ろに行が入らないようにする高さ */}
            <input
              type="radio"
              name={name}
              value={option.label}
              checked={checked}
              onChange={() => onChange(option.value)}
              className="absolute inset-0 size-full opacity-0 sm:scroll-mb-24"
            />
            <span
              aria-hidden
              className={`size-4 shrink-0 rounded-full border-2 ${checked ? "border-mark bg-mark" : "border-muted"}`}
            />
            <span className="flex min-w-0 flex-1 flex-col">
              <span
                className={`break-words ${option.strong ? "font-bold" : ""}`}
              >
                {option.label}
              </span>
              {option.description}
            </span>
            {option.aside}
          </label>
        );
      })}
    </div>
  );
}
