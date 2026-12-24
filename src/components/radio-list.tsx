import type { ReactNode } from "react";

// 一覧から1つ選ぶもの。丸の付いた行を並べ、選んでいる行に地を敷く。解く準備の Topic で使う。
// description は名前の下に、aside は行の右に出す。
// 行の地は、中身の左右の端をほかのものとそろえるために、12px ずつ外へ出す。
// スマホの幅では、一覧を画面の残りの高さに収め、中を送れるようにする。
// 前提：高さの決まった縦並び（flex）のすぐ中に置く（解く準備の main.tsx と setup-form.tsx）。
// 高さ0から伸ばし、中身の高さで止める。中身の高さから縮める形にすると、外側の min-height が全行分の高さになり、ページが縦に長くなる。
// min-h-24 は、注意書きが折り返し、帯が出ても 375×553 に収まる高さ。
// relative は、行の中の sr-only（absolute）を、送る箱の中に収めるため。ないと、隠れている行の分だけページが縦に長くなる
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
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="relative -mx-3 flex flex-col max-sm:h-0 max-sm:max-h-max max-sm:min-h-24 max-sm:grow max-sm:overflow-y-auto"
    >
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <button
            key={option.label}
            type="button"
            role="radio"
            aria-checked={checked}
            onClick={() => onChange(option.value)}
            className={`flex shrink-0 items-center gap-3 rounded-md px-3 py-2 text-left text-sm -outline-offset-2 ${checked ? "bg-accent-soft" : "hover:bg-surface"}`}
          >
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
          </button>
        );
      })}
    </div>
  );
}
