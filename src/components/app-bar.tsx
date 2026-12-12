import Link from "next/link";
import { Logo } from "./logo";

// 上のバー。左にロゴ（Home へ）、右にログアウト（docs/ui.md の「上のバー」）。
// ページを送っても画面の上に残す（solve-bar.tsx と review-view.tsx の上のバーも同じ）。z-20 は、プルダウンの一覧（z-10）より上にするため。
// fixed でなく sticky なのは、中身の上にバーの高さの余白を足さずに済むため。
// 前提：header を囲む要素が、ページの下の端まで続いている（短いと、途中で上に送られて消える）
export function AppBar({
  signOutAction,
}: {
  signOutAction: () => Promise<void>;
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-bg">
      <div className="mx-auto flex max-w-page items-center justify-between px-4 py-3">
        <Link href="/" className="flex">
          <Logo size="sm" />
        </Link>
        <form action={signOutAction} className="flex">
          <button type="submit" className="text-sm text-muted">
            ログアウト
          </button>
        </form>
      </div>
    </header>
  );
}
