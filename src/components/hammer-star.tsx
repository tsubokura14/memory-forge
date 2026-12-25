// 「ハンマーと星」の絵。ログインと、アプリのアイコン（src/components/app-icon.tsx）で使う。
// 色はここにだけ書く（理由は docs/design.md の「CSS の外で使う色も、トークンから取り出す」）。
// public/ のファイルにすると、ログインしていないと読めない（src/proxy.ts が Login に移す）ので、部品の中に SVG で書く。
// 前提：グラデーションの id が決まった名前なので、1つの画面に1つだけ置く

// 角の丸みは、幅 512 の中で 115（幅の 22.5%）
const ROUNDED = 115;

type Art = {
  // 角を丸く切り抜くか。端末が切り抜くところでは丸めない
  rounded: boolean;
  // ブラウザのタブ用。16px でも形がわかるように、小さい星を描かず、ハンマーと星を大きくする
  tiny?: boolean;
  className?: string;
  width?: number;
  height?: number;
};

// next/og は、<svg> の中に部品（関数）があると描けないので、部品にせず、要素を返す関数にする
export function hammerStarSvg({ rounded, tiny = false, ...size }: Art) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      aria-hidden
      {...size}
    >
      <defs>
        <linearGradient id="hammer-star-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b1a45" />
          <stop offset="0.5" stopColor="#46306f" />
          <stop offset="1" stopColor="#a34f78" />
        </linearGradient>
        <radialGradient id="hammer-star-light">
          <stop offset="0" stopColor="#ff9d5a" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ff9d5a" stopOpacity="0" />
        </radialGradient>
        <clipPath id="hammer-star-frame">
          <rect width="512" height="512" rx={rounded ? ROUNDED : 0} />
        </clipPath>
      </defs>
      <g clipPath="url(#hammer-star-frame)">
        <rect width="512" height="512" fill="url(#hammer-star-sky)" />
        <circle cx="376" cy="356" r="190" fill="url(#hammer-star-light)" />
        <g transform={tiny ? "translate(-58.4 -58.4) scale(1.2)" : undefined}>
          <g transform="translate(-30 -14) rotate(45 256 256)">
            <rect
              x="236"
              y="196"
              width="40"
              height="232"
              rx="18"
              fill="#f0803c"
            />
            <path
              d="M186 116H330A14 14 0 0 1 344 130V196A14 14 0 0 1 330 210H206Q160 206 134 166Q152 122 186 116Z"
              fill="#fff1da"
            />
          </g>
          <path
            d="M376 296Q388 344 436 356Q388 368 376 416Q364 368 316 356Q364 344 376 296Z"
            fill="#ffe2a0"
            transform={tiny ? "translate(-188 -178) scale(1.5)" : undefined}
          />
        </g>
        {tiny ? null : (
          <path
            d="M290 384Q294.8 403.2 314 408Q294.8 412.8 290 432Q285.2 412.8 266 408Q285.2 403.2 290 384ZM436 250Q440 266 456 270Q440 274 436 290Q432 274 416 270Q432 266 436 250Z"
            fill="#fff1da"
          />
        )}
      </g>
    </svg>
  );
}

export function HammerStar({ className }: { className: string }) {
  return hammerStarSvg({ rounded: true, className });
}
