import { signOutAction } from "@/app/(app)/actions";
import { SceneLayout } from "@/components/scene/scene-layout";
import { SceneNav } from "@/components/scene/scene-nav";
import { SceneVeil } from "@/components/scene/scene-veil";

// 解く準備の画面の入れ物（page.tsx の読み込み中・エラーと、study.tsx の解く準備で同じものを使う）。
// スマホの幅では、画面の高さの縦並びにして1画面に収める（scene.css。縮むのは Topic の一覧だけ）
export function SetupScreen({
  title,
  children,
}: {
  // 科目の名前。読み込めなかったときは渡さない
  title?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <SceneLayout
      scene="setup"
      header={
        <>
          <SceneNav
            back={{ href: "/", label: "ホームへ戻る" }}
            signOutAction={signOutAction}
          />
          {/* 低い画面では絵も低くするので、「←」とメニューの間に上げる（SceneNav の高さの 56px から、12px のところまで） */}
          <div className="relative px-5.5 text-scene-text sm:pr-9 sm:pl-6.5 short:-mt-11 short:px-15">
            <div className="relative isolate flex w-fit flex-col gap-0.5 short:gap-0">
              <SceneVeil />
              <p className="text-xs font-bold">解く準備</p>
              {title && (
                <h1 className="text-3xl font-bold wrap-anywhere max-sm:line-clamp-2 short:text-xl">
                  {title}
                </h1>
              )}
            </div>
          </div>
        </>
      }
    >
      <div className="flex grow flex-col pt-4 sm:pt-9 short:pt-2.5">
        {children}
      </div>
    </SceneLayout>
  );
}
