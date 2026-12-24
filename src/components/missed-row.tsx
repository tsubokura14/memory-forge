import { Icon } from "@/components/icons";

// Result の「間違えた問題」の行。左に danger の x、問題文の1行目（明朝。長いときは折り返す）と Topic、右に chevron-right。
// 押すと onClick（見直しを開く）。
// 指を乗せたときの地だけを、中身の左右の端より 12px ずつ外へ出す
export function MissedRow({
  text,
  topic,
  onClick,
}: {
  text: string;
  topic: string;
  onClick: () => void;
}) {
  return (
    <li className="flex">
      <button
        type="button"
        onClick={onClick}
        className="-mx-3 flex flex-1 items-start gap-2.5 rounded-md px-3 py-2.75 text-left hover:bg-surface"
      >
        <Icon name="x" className="mt-1.5 shrink-0 text-base text-danger" />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="font-body text-base wrap-anywhere">
            {text.split("\n")[0]}
          </span>
          <span className="text-xs text-muted">{topic}</span>
        </span>
        <Icon
          name="chevron-right"
          className="shrink-0 self-center text-lg text-muted"
        />
      </button>
    </li>
  );
}
