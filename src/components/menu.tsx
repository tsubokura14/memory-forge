"use client";

import Link from "next/link";
import { startTransition, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";

const ITEM =
  "flex min-h-15 w-full items-center gap-4 rounded-sm px-4 text-left text-base hover:bg-surface";

// 絵の右上のメニュー。スマホの幅では左へ、広い幅では右の紙の上へ開く。もう一度押す・外側を押す・Esc・どれかを選ぶと閉じる
export function Menu({
  signOutAction,
}: {
  signOutAction: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      // 中のリンクを選んでいたときに、選んでいるところがなくならないように
      buttonRef.current?.focus();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // <form action> にすると、閉じたときに form が消え、送られないことがあるので、直接呼ぶ
  function signOut() {
    close();
    startTransition(() => signOutAction());
  }

  return (
    <div ref={ref} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label="メニュー"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex size-11 items-center justify-center rounded-full text-xl leading-none"
      >
        <Icon name={open ? "x" : "menu"} />
      </button>
      {open && (
        <div className="absolute top-full right-0 mt-1 w-68 rounded-md bg-bg p-2 text-text shadow-popover sm:right-auto sm:left-0">
          <Link href="/manage" onClick={close} className={ITEM}>
            <Icon name="list" className="text-xl leading-none text-muted" />
            問題の管理
          </Link>
          <Link href="/settings" onClick={close} className={ITEM}>
            <Icon name="settings" className="text-xl leading-none text-muted" />
            設定
          </Link>
          <div className="my-2 border-t border-border" />
          <button type="button" onClick={signOut} className={ITEM}>
            <Icon name="log-out" className="text-xl leading-none text-muted" />
            ログアウト
          </button>
        </div>
      )}
    </div>
  );
}
