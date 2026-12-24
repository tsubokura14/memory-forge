"use client";

import { useLayoutEffect, useRef } from "react";

// スマホの幅で、送ると低くなる絵の <header>。低くなること自体は scene.css の sticky が行い、
// ここでは低くなった割合（0〜1）を CSS の変数 --scene-shrink に書くだけにする（絵の位置と濃さは scene.css が変える）。
// CSS だけの仕組み（animation-timeline: scroll()）を使わないのは、古い iPhone で動かず、
// Playwright が画像を撮るときにアニメーションを終わりまで進めるので、送っていない状態を撮れないため
export function ShrinkingHeader({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  // 読み込み直しや「戻る」で、途中まで送った位置から始まることがあるので、描く前に1回合わせる
  useLayoutEffect(() => {
    const header = ref.current!;
    let distance = 0;
    function update() {
      const shrink =
        distance > 0 ? Math.min(Math.max(window.scrollY / distance, 0), 1) : 0;
      header.style.setProperty("--scene-shrink", String(shrink));
    }
    // 低くなりきるまでに送る長さは、sticky の top（88px − 絵の高さ）から読む。広い幅では top が 0 なので、低くならない
    function measure() {
      distance = -parseFloat(getComputedStyle(header).top);
      update();
    }
    measure();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return <header ref={ref}>{children}</header>;
}
