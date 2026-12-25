import type { Metadata } from "next";
import { Geist_Mono, Noto_Sans_JP, Noto_Serif_JP } from "next/font/google";
import { BackGuardListener } from "@/components/back-guard";
import { brightnessScript } from "@/components/brightness";
import { sceneThemeScript } from "@/components/scene-theme";
import { readAppColors } from "@/server/app-colors";
import "@/styles/globals.css";

// 書体の CSS 変数（--font-noto-sans-jp など）は、tokens.css の --font-* の並びの最後から使う。
// OS に md-leaf と同じ書体がない端末（画面の画像を撮る Docker の中など）だけが、これらで出す
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});
// 英字（latin）の範囲だけを先読みする。日本語の文字は subsets で選べないので、Google Fonts が文字の範囲ごとに分けて配り、
// ブラウザが要る範囲のファイルだけをあとから読む
const notoSansJp = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-noto-sans-jp",
});
const notoSerifJp = Noto_Serif_JP({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-noto-serif-jp",
});

export const metadata: Metadata = {
  title: "memory-forge",
  // iPhone の Safari は、マニフェストではなくこれを読んで、ホーム画面から全画面で開く。
  // viewport-fit=cover は付けない（絵の上のメニューなどが時刻や電池の部分の下にもぐるため）。
  // statusBarStyle は default（black-translucent は本文が帯の下にもぐり、時刻の文字がいつも白になるため）
  appleWebApp: {
    capable: true,
    title: "memory-forge",
    statusBarStyle: "default",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ja"
      className={`${geistMono.variable} ${notoSansJp.variable} ${notoSerifJp.variable}`}
      // data-theme と data-scene-theme は、下のスクリプトが React より先に付けるので、サーバーの HTML と食い違う
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: brightnessScript() }} />
        <script
          dangerouslySetInnerHTML={{
            __html: sceneThemeScript(readAppColors().bar),
          }}
        />
      </head>
      <body className="bg-bg font-ui text-text">
        <BackGuardListener />
        {children}
      </body>
    </html>
  );
}
