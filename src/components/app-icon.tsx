import { ImageResponse } from "next/og";
import { HAMMER_PATHS } from "@/components/icons";
import { readAppColors } from "@/server/app-colors";

// hammer の線（線の太さ 2 を含む）の外枠は、24 の方眼の中で x 2.006〜23、y 4.259〜21.994。
// 中心（12.503, 13.127）が方眼の中心（12, 12）に来るように viewBox をずらし、見た目で真ん中に置く
const VIEW_BOX = "0.5 1.13 24 24";

// アプリのアイコンの画像（docs/specs/home-screen-app.md の「アイコン」）。md-leaf のアイコンと同じ作り。
// 見た目（地あり：ホーム画面、透明：ブラウザのタブ）と理由は docs/ui.md の「アプリのアイコン」
export function appIconImage(
  size: number,
  {
    hammerRatio = 0.5,
    transparent = false,
  }: { hammerRatio?: number; transparent?: boolean } = {},
) {
  const colors = readAppColors();
  const stroke = transparent ? colors.light.accent : colors.dark.accent;
  const hammer = size * hammerRatio;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: transparent ? "transparent" : colors.dark.bg,
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={hammer}
        height={hammer}
        viewBox={VIEW_BOX}
        fill="none"
        stroke={stroke}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {HAMMER_PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
    </div>,
    { width: size, height: size },
  );
}
