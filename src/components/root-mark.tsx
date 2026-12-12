"use client";

import { useLayoutEffect } from "react";

// この部品が出ている間だけ、<html> に印を付ける。引っ張っての更新と左右のフリックを、画面ごとに変えるため（globals.css の overscroll-behavior）。
// CSS の :has() で画面の中の印を探さないのは、Next.js がほかの画面に移っても前の画面を消さずに隠して残すので、Home を離れても当たり続けるため。
// 後始末は、隠れるときにも動く。
// 前提：同じ印を付ける部品は、同時に1つしか出ない（2つ出ると、片方が消えたときに印もなくなる）
export function RootMark({
  name,
}: {
  name: "data-pull-refresh" | "data-solving";
}) {
  useLayoutEffect(() => {
    document.documentElement.setAttribute(name, "");
    return () => document.documentElement.removeAttribute(name);
  }, [name]);
  return null;
}
