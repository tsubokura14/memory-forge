import Link from "next/link";
import { buttonClass } from "@/components/button";

// Manage の紙の上。説明、右に取り込むと、選んでいる Subject の export（children）を並べる。
// export は選んでいる Subject がわかってから出すので、一覧と一緒に組み立てる（manage-view.tsx）
export function ManageHeader({ children }: { children?: React.ReactNode }) {
  return (
    // スマホの幅と、紙が狭くて1行に入らないときは、ボタンを説明の下に置く
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
      <p className="text-sm text-muted">
        問題の取り込み・書き出し・削除をします。
      </p>
      <div className="flex flex-wrap gap-2 self-start sm:self-auto">
        <Link href="/manage/import" className={buttonClass()}>
          取り込む
        </Link>
        {children}
      </div>
    </div>
  );
}
