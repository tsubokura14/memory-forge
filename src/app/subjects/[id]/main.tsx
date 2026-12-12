import { signOutAction } from "@/app/(app)/actions";
import { AppBar } from "@/components/app-bar";

// Setup の画面の入れ物と、見出しの上の画面の種類（page.tsx の読み込み中・エラーと、study.tsx の Setup で同じものを使う）
export const KICKER = "解く準備";

// 上のバーと中身。スマホの幅では、画面の高さの縦並びにして1画面に収める（縮むのは Topic の一覧だけ）。
// dvh なのは、スマホのブラウザのアドレスバーの出入りに合わせるため。
// min-h-max は、一覧を最小の高さまで縮めても収まらない低い画面で、ページを送れるようにするため
export function SetupScreen({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-sm:flex max-sm:h-dvh max-sm:min-h-max max-sm:flex-col">
      <AppBar signOutAction={signOutAction} />
      <main className="mx-auto flex w-full max-w-page flex-col gap-6 px-4 pt-6 pb-10 max-sm:grow max-sm:gap-3 max-sm:py-4 short:gap-2 short:py-2">
        {children}
      </main>
    </div>
  );
}
