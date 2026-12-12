import type { ReactNode } from "react";

// 一覧から1つ選ぶもの（docs/ui.md の「選ぶもの」の、丸の付いた行）。Setup の Topic で使う。
// description は名前の下に、aside は行の右に出す。
// fitScreen は、スマホの幅で一覧を画面の残りの高さに収め、中を送れるようにする。最後の行（All）は、送っても一覧の下に残す。
// 前提：高さの決まった縦並び（flex）のすぐ中に置く（Setup の main.tsx と setup-form.tsx）
// 高さ0から伸ばし、中身の高さで止める。中身の高さから縮める形にすると、外側の min-h-max が全行分の高さになり、ページが縦に長くなる。
// min-h-24 は、注意書きが折り返し、帯が出ても 375×553 に収まる高さ（2行に少し足りない）。
// scroll-pb は、キーボードで選んだ行が、下に残した行に隠れないようにするため
const FIT_SCREEN =
  "max-sm:h-0 max-sm:max-h-max max-sm:min-h-24 max-sm:grow max-sm:scroll-pb-20 max-sm:overflow-y-auto";

export function RadioList<T>({
  label,
  options,
  value,
  onChange,
  fitScreen = false,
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
  fitScreen?: boolean;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`flex flex-col overflow-hidden rounded-md border border-border bg-bg ${fitScreen ? FIT_SCREEN : ""}`}
    >
      {options.map((option, i) => {
        const checked = option.value === value;
        const stays = fitScreen && i === options.length - 1;
        return (
          <button
            key={option.label}
            type="button"
            role="radio"
            aria-checked={checked}
            onClick={() => onChange(option.value)}
            className={`flex shrink-0 items-center gap-3 border-border px-4 py-3 text-left text-sm not-first:border-t ${checked ? "bg-accent-soft" : "bg-bg hover:bg-surface"} ${fitScreen ? "short:py-2" : ""} ${stays ? "max-sm:sticky max-sm:bottom-0" : ""}`}
          >
            <span
              aria-hidden
              className={`size-4 shrink-0 rounded-full border-2 ${checked ? "border-accent bg-accent" : "border-muted"}`}
            />
            <span className="flex min-w-0 flex-1 flex-col gap-1.5">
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
