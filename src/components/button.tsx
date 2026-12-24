// ボタン。両端を丸くする。primary は画面の主な操作（1画面に1つ）、outline はほかの操作（docs/ui.md の「ボタン」）。
// danger は、danger の帯の中に置く操作（もう一度読み込むなど。size は banner）。
// 取り消せない操作（docs/ui.md の「取り消せない操作（削除）」）は3つ。destructive は確認のダイアログの delete、
// deleteIcon はプルダウンの右の delete の印だけのボタン（size は icon）、deleteText は一覧の行の delete（size は sm）。
// flag は解く画面の不備（size は flag）、flagged は旗が付いている間の同じボタン。
// unflag は Manage の一覧の行の印を外す操作（size は sm）。
// filter は Manage の絞り込みの flagged（size は filter）、filterActive は押している間の同じボタン。filter は surface の面に置くので、枠を border より濃くする
const VARIANTS = {
  primary: "bg-accent text-on-accent",
  outline: "border border-border",
  danger: "border border-danger text-danger",
  destructive: "bg-danger text-on-accent",
  deleteIcon: "hover:bg-danger-soft hover:text-danger",
  deleteText: "hover:bg-danger-soft hover:text-danger",
  flag: "",
  flagged: "bg-warning-soft text-warning",
  unflag: "text-warning",
  filter: "border border-border-strong",
  filterActive: "border border-warning bg-warning-soft text-warning",
};

// lg は、幅いっぱいに大きく置く操作（Setup の start、解く画面の下に固定した操作）。
// banner は、帯が高くなりすぎないように、md より上下の余白を狭くしたもの。
// 下に固定した操作では、文字の小さい outline を横の primary と並べるので、並べた入れ物の高さまで伸ばし、文字を上下の真ん中に置く。
// wide は、0件の面の真ん中に1つだけ置く操作。
// flag は、問題の上の行の右端に置く不備。
// icon は、プルダウンと同じ高さの正方形。filter は、プルダウンと同じ高さで、左に印を置く
const SIZES = {
  md: "px-4 py-2",
  banner: "px-4 py-1.5",
  lg: "flex h-full w-full items-center justify-center px-4 py-3",
  wide: "px-7 py-2.5",
  sm: "px-2 py-1",
  flag: "px-3.5 py-2",
  icon: "flex size-10 shrink-0 items-center justify-center",
  filter: "flex items-center gap-1 px-4 py-2",
};

// lg の outline は、下に固定した操作の脇の操作（解説を見るなど）なので、主な操作より小さい文字にする
function textClass(variant: keyof typeof VARIANTS, size: keyof typeof SIZES) {
  if (variant === "deleteIcon") return "text-muted";
  if (variant === "deleteText") return "text-xs text-muted";
  if (variant === "unflag") return "text-xs";
  if (variant === "flag" || variant === "filter") return "text-sm text-muted";
  if (variant === "flagged") return "text-sm font-bold";
  if (variant === "outline") return "text-sm text-text";
  // 主な操作（primary）と、確認のダイアログの削除（destructive）だけ太字にする（太さは 400 と 700 の2つ）
  const weight =
    variant === "primary" || variant === "destructive" ? "font-bold" : "";
  return `${size === "lg" ? "text-base" : "text-sm"} ${weight}`;
}

// リンク（Next.js の Link）を、ボタンと同じ見た目にするときに使う
export function buttonClass(
  variant: keyof typeof VARIANTS = "primary",
  size: keyof typeof SIZES = "md",
) {
  return `rounded-full disabled:opacity-50 ${SIZES[size]} ${VARIANTS[variant]} ${textClass(variant, size)}`;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: React.ComponentProps<"button"> & {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
}) {
  return (
    <button
      className={`${buttonClass(variant, size)} ${className}`}
      {...props}
    />
  );
}
