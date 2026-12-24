import Link from "next/link";
import { Icon } from "@/components/icons";
import { Menu } from "@/components/menu";

// 絵の上の端に重ねる、左の「←」と右のメニュー。SceneLayout の header に渡す。
// z-20 は、開いたメニューを、スマホの幅であとから重なる紙と、紙の中のプルダウンの一覧（z-10）より上にするため。
// 広い幅の右の余白は、紙が絵に重なる長さ（--scene-overlap の 28px）に 8px を足したもの
export function SceneNav({
  back,
  signOutAction,
}: {
  // ホームと結果では渡さない
  back?: { href: string; label: string };
  signOutAction: () => Promise<void>;
}) {
  return (
    <div className="relative z-20 flex items-center px-3 py-1.5 text-scene-text sm:pr-9">
      {back && (
        <Link
          href={back.href}
          aria-label={back.label}
          className="flex size-11 items-center justify-center rounded-full text-xl leading-none"
        >
          <Icon name="arrow-left" />
        </Link>
      )}
      <div className="ml-auto">
        <Menu signOutAction={signOutAction} />
      </div>
    </div>
  );
}
