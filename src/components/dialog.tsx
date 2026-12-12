"use client";

import { useEffect, useId, useRef } from "react";

// 確かめのダイアログ（docs/ui.md の「ダイアログ」）。ブラウザの <dialog> を showModal で開き、後ろの画面を押せなくする。
// lead は説明の上に出すもの（1問の削除の問題文の1行目）、children は説明の下に出すもの（消せなかったときの帯）。
// Esc と外側（暗くなっているところ）を押したときは onCancel を呼ぶ。閉じるかどうかは、open を持つ側が決める
export function Dialog({
  open,
  title,
  lead,
  description,
  children,
  actions,
  onCancel,
}: {
  open: boolean;
  title: string;
  lead?: React.ReactNode;
  description: string;
  children?: React.ReactNode;
  actions: React.ReactNode;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  // 押しはじめたところが、ダイアログの外側だったか
  const pressedOutside = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onCancel]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      // ブラウザに閉じさせず、Esc と外側は自分で受ける。ブラウザに任せると、Chrome は Android の「戻る」で
      // ダイアログを直接閉じ、操作のないまま続けた2回目（Esc も同じ）は止められず、消している間も閉じてしまう
      closedby="none"
      // closedby を知らないブラウザの Esc。上の keydown と両方動いても、onCancel は閉じるだけなので困らない
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onPointerDown={(event) => {
        pressedOutside.current = isOutside(event);
      }}
      onClick={(event) => {
        // 押しはじめと離したところの両方が外側のときだけ閉じる（中の文字を選んで外まで引きずったときに閉じないため）
        if (pressedOutside.current && isOutside(event)) onCancel();
      }}
      className="inset-x-4 m-auto w-auto max-w-sm rounded-md border border-border bg-bg p-5 text-text shadow-popover backdrop:bg-overlay"
    >
      <h2 id={titleId} className="text-lg font-bold">
        {title}
      </h2>
      {lead && <div className="mt-2 text-sm">{lead}</div>}
      <p className="mt-2 text-sm text-muted">{description}</p>
      {children && <div className="mt-4">{children}</div>}
      <div className="mt-5 flex justify-end gap-2">{actions}</div>
    </dialog>
  );
}

// 外側（::backdrop）を押すと、<dialog> 自身が押されたことになる。内側の余白と見分けるために、押した位置も見る。
// キーボードで押したボタンの click は位置が 0 になることがあるので、<dialog> 自身が押されたときだけにする
function isOutside(event: React.MouseEvent<HTMLDialogElement>) {
  if (event.target !== event.currentTarget) return false;
  const box = event.currentTarget.getBoundingClientRect();
  return (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  );
}
