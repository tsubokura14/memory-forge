import { SceneLayout } from "@/components/scene/scene-layout";
import { SceneNav } from "@/components/scene/scene-nav";
import { signOutAction } from "./actions";

// 問題の管理・取り込み・設定の外側。小さい絵の上に「←」・メニュー・見出しを出し、紙に中身を置く
export function SmallScene({
  title,
  back,
  children,
}: {
  title: string;
  back: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <SceneLayout
      scene="small"
      header={
        <>
          <SceneNav back={back} signOutAction={signOutAction} />
          <h1 className="relative px-5.5 text-xl font-bold text-scene-text sm:pr-9 sm:pl-6.5">
            {title}
          </h1>
        </>
      }
    >
      <div className="pt-5 pb-10 sm:pt-9">{children}</div>
    </SceneLayout>
  );
}
