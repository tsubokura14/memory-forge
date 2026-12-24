"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { View } from "./question-view";

const TOP: Record<View, number> = { question: 0, explanation: 0 };

// 問題と解説の切り替え。切り替えるときに今の読んでいた場所を覚え、もう一方の読んでいた場所に戻す（まだ開いていなければ一番上）。
// questionKey は今の問題を見分ける値。変わったら、問題を一番上から出し、覚えた場所を捨てる
export function useReadingView(questionKey: number) {
  const [shown, setShown] = useState<{ questionKey: number; view: View }>({
    questionKey,
    view: "question",
  });
  const positions = useRef(TOP);
  // 次の問題に進んだら、前の問題で解説を見ていても、問題から出す
  const view = shown.questionKey === questionKey ? shown.view : "question";

  // 前提：送るのはページ全体（docs/design.md の「絵と紙の入れ物」）。
  // useEffect にすると、切り替えた中身が、前の場所のまま一瞬見える
  useLayoutEffect(() => {
    positions.current = TOP;
  }, [questionKey]);
  useLayoutEffect(() => {
    window.scrollTo(0, positions.current[view]);
  }, [questionKey, view]);

  function changeView(next: View) {
    positions.current = { ...positions.current, [view]: window.scrollY };
    setShown({ questionKey, view: next });
  }

  return [view, changeView] as const;
}
