import { ImageResponse } from "next/og";
import { hammerStarSvg } from "@/components/hammer-star";

// アプリのアイコンの画像（docs/specs/home-screen-app.md の「アイコン」）。
// 見た目（ホーム画面とブラウザのタブの違い）と理由は docs/ui.md の「アプリのアイコン」
export function appIconImage(
  size: number,
  { tab = false }: { tab?: boolean } = {},
) {
  return new ImageResponse(
    hammerStarSvg({ rounded: tab, tiny: tab, width: size, height: size }),
    { width: size, height: size },
  );
}
