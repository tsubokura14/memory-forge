// ログインに置く「ハンマーと星」。角は、幅の 22.5% の丸みで切り抜く。
// public/ のファイルにすると、ログインしていないと読めない（src/proxy.ts が Login に移す）ので、部品の中に SVG で書く。
// 前提：グラデーションの id が決まった名前なので、1つの画面に1つだけ置く
export function HammerStar({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 512 512" aria-hidden className={className}>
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
          <rect width="512" height="512" rx="115" />
        </clipPath>
      </defs>
      <g clipPath="url(#hammer-star-frame)">
        <rect width="512" height="512" fill="url(#hammer-star-sky)" />
        <circle cx="376" cy="356" r="190" fill="url(#hammer-star-light)" />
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
        />
        <path
          d="M290 384Q294.8 403.2 314 408Q294.8 412.8 290 432Q285.2 412.8 266 408Q285.2 403.2 290 384ZM436 250Q440 266 456 270Q440 274 436 290Q432 274 416 270Q432 266 436 250Z"
          fill="#fff1da"
        />
      </g>
    </svg>
  );
}
