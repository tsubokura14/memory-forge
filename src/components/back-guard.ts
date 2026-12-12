"use client";

import { useEffectEvent, useLayoutEffect } from "react";

// 端末の「戻る」（ブラウザの戻る）を、画面を移らずに受け止める。決まりと理由は docs/design.md の「「戻る」は useBackGuard で受け止める」。
//
// 履歴の移動（history.go）は少しあとに終わるので、積む・下ろすをすぐには並べず、
// 「受け止めたいか（guard）」と「積んだ履歴の上にいるか（onGuard）」を見比べて、移動が終わるたびに1つずつ近づける。
// これで、閉じてすぐ開き直しても、積んだ数がずれない

type Guard = { onBack: () => void };

// 今「戻る」を受け止めているもの。前提：同時に1つだけ（Solve・見直し・Manage は、同時に出ない）
let guard: Guard | null = null;
let onGuard = false;
// 積んだ履歴の URL。ここから変わっていたら、ほかの画面に移っている
let guardUrl = "";
// 自分で始めて、まだ終わっていない移動（-1 は下ろす、1 は積んだところへ戻す）
let moving: -1 | 1 | null = null;

function isMarked(state: unknown) {
  return (state as { backGuard?: boolean } | null)?.backGuard === true;
}

function move(delta: -1 | 1) {
  moving = delta;
  window.history.go(delta);
}

function arrive() {
  onGuard = isMarked(window.history.state);
  guardUrl = window.location.href;
}

function settle() {
  if (moving) return;
  // 移動を待たずに URL が変わるのは、積んだところから Next.js がほかの画面へ移ったとき。
  // 受け止めていないのに印があるのは、積んだところで読み込み直したときや、ほかの画面から積んだところへ戻ってきたとき
  if (!onGuard || window.location.href !== guardUrl) arrive();

  if (guard && !onGuard) {
    // 「戻る」で、後ろの画面の位置が動かないようにする。積む履歴にも引き継がれる
    window.history.scrollRestoration = "manual";
    // URL を渡さない。Next.js は自分の状態を写すだけで、画面を組み立て直さない
    window.history.pushState({ backGuard: true }, "");
    onGuard = true;
  } else if (!guard && onGuard) {
    move(-1);
  } else if (onGuard && !isMarked(window.history.state)) {
    // Next.js は、サーバーアクションなどで画面を組み立て直すと、今の履歴の状態を書き換えて印を消す。
    // 消えたまま読み込み直すと、積んだ分を下ろせない
    window.history.replaceState(
      { ...window.history.state, backGuard: true },
      "",
    );
  }
  if (!onGuard) {
    window.history.scrollRestoration = "auto";
  }
}

function onPopState(event: PopStateEvent) {
  const moved = moving;
  moving = null;
  if (window.location.href !== guardUrl || (!moved && !onGuard)) {
    // ほかの画面へ移った（履歴の長押しなど）か、受け止めていない。Next.js に任せる
    arrive();
    settle();
    return;
  }
  // 積んだ履歴との間の移動は、Next.js に渡さない。渡すと、画面を組み立て直す（next の app-router.js の onPopState）
  event.stopImmediatePropagation();
  onGuard = moved === 1;
  if (!moved && guard) {
    guard.onBack();
    // 積み直さずに、積んだところへ戻す。受け止めるのをやめていれば、着いたあとに settle が下ろす
    move(1);
    return;
  }
  settle();
}

// 描き終えてから合わせる。同じ描き直しの中で外れてすぐ付いたときに、下ろして積み直さずに済む
function scheduleSettle() {
  queueMicrotask(settle);
}

// ルートの layout に1つだけ置く。「戻る」を、Next.js より先に受ける。
// window で起きる popstate は、capture を付けても、登録した順に動く。Next.js は useEffect で登録するので、
// その前に動く useLayoutEffect で登録する。useBackGuard の中で登録すると、Next.js のあとになって止められない
export function BackGuardListener() {
  useLayoutEffect(() => {
    // 外さない。外して付け直すと、Next.js のあとになる（同じ関数なので、重ねて登録されることはない）
    window.addEventListener("popstate", onPopState);
    // 積んだところで読み込み直したときに残っている履歴を下ろす
    scheduleSettle();
  }, []);
  return null;
}

// active の間、「戻る」で画面を移らずに onBack を呼ぶ。onBack が何もしなくても、画面は移らない
export function useBackGuard(active: boolean, onBack: () => void) {
  const handleBack = useEffectEvent(onBack);

  // useLayoutEffect の後始末は、Next.js が画面を消さずに隠したときにも動く
  useLayoutEffect(() => {
    if (!active) return;
    const own: Guard = { onBack: () => handleBack() };
    guard = own;
    return () => {
      if (guard === own) guard = null;
      scheduleSettle();
    };
  }, [active]);

  // 毎回の描き直しで合わせる。Next.js が消した印を付け直すため
  useLayoutEffect(scheduleSettle);
}
