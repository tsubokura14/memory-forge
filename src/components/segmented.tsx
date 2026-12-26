import { useId } from "react";

// text の横の余白は、320px の画面でも、設定の明るさの3つが1行に収まる大きさ
const WIDTHS = {
  text: "flex-auto px-1.5 py-2 whitespace-nowrap sm:px-4",
  "text-on-mobile":
    "py-1.5 max-sm:flex-auto max-sm:px-1.5 max-sm:whitespace-nowrap sm:flex-1 short:py-1",
};

// 少しの中から1つ選ぶもの（docs/ui.md の「選ぶもの」の、横に並べたボタン）。Setup の対象・順番・問題数と、設定の明るさで使う。
// fit は、ボタンの幅の決め方。text は文字の長さに合わせ、余った幅を分け合う（文字は折り返さない）。
// text-on-mobile は、スマホの幅だけ text、ほかは等分。
// value が options のどれとも違えば（明るさを読み終わるまでの null）、どれも選ばれていない見た目にする。
// ブラウザの radio を、見えなくしてボタンに重ねる（理由は src/app/(app)/settings/scene-theme-picker.tsx）。
// name は組ごとに変える。同じだと、ほかの組のものまで1つの組として扱われるため
export function Segmented<T>({
  label,
  options,
  value,
  onChange,
  fit,
}: {
  label: string;
  options: { value: T; label: React.ReactNode }[];
  value: T | null;
  onChange: (value: T) => void;
  fit: keyof typeof WIDTHS;
}) {
  const name = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex gap-1 rounded-md bg-surface p-1"
    >
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <label
            key={String(option.value)}
            className={`${WIDTHS[fit]} relative rounded-sm text-center text-sm outline-offset-2 outline-mark has-focus-visible:outline-2 ${checked ? "bg-pick font-bold text-text" : "text-muted"}`}
          >
            <input
              type="radio"
              name={name}
              value={String(option.value)}
              checked={checked}
              onChange={() => onChange(option.value)}
              className="absolute inset-0 size-full opacity-0"
            />
            {option.label}
          </label>
        );
      })}
    </div>
  );
}
