// text の横の余白は、320px の画面でも、テーマの3つが1行に収まる大きさ
const WIDTHS = {
  equal: "flex-1",
  text: "flex-auto px-1.5 whitespace-nowrap sm:px-4",
  "text-on-mobile":
    "max-sm:flex-auto max-sm:px-1.5 max-sm:whitespace-nowrap sm:flex-1 short:py-1",
};

// 少しの中から1つ選ぶもの（docs/ui.md の「選ぶもの」の、横に並べたボタン）。Setup の対象・順番・問題数と、Settings のテーマで使う。
// fit は、ボタンの幅の決め方。equal は等分、text は文字の長さに合わせ、余った幅を分け合う（文字は折り返さない）。
// text-on-mobile は、スマホの幅だけ text、ほかは equal
export function Segmented<T>({
  label,
  options,
  value,
  onChange,
  fit = "equal",
}: {
  label: string;
  options: { value: T; label: React.ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  fit?: keyof typeof WIDTHS;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex gap-1 rounded-md bg-surface p-1"
    >
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            role="radio"
            aria-checked={checked}
            onClick={() => onChange(option.value)}
            className={`${WIDTHS[fit]} rounded-sm border py-1.5 text-sm ${checked ? "border-border bg-bg font-bold text-text" : "border-transparent text-muted"}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
