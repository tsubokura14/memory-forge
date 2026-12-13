"use client";

import { useState } from "react";
import { useBackGuard } from "@/components/back-guard";
import { Icon } from "@/components/icons";
import type { MissedQuestion } from "@/server/solve/result";
import {
  Explanation,
  QuestionBody,
  QuestionMeta,
  type View,
  ViewToggle,
} from "./question-view";

// 間違えた問題の見直し。その回で答えたときの、答えたあとの Solve の見た目で出す。記録は送らない。
// 進み具合・不備・次の問題へは出さない（解いている回と見分け、戻り先を「結果に戻る」だけにするため）
export function ReviewView({
  missed,
  onBack,
}: {
  missed: MissedQuestion;
  onBack: () => void;
}) {
  const [view, setView] = useState<View>("question");
  const { question, selected, answer, explanationHtml } = missed.review;
  useBackGuard(true, onBack);
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-border bg-bg">
        <div className="mx-auto flex max-w-page items-center px-4 py-2">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1 text-sm text-muted"
          >
            <Icon name="arrow-left" className="text-base" />
            結果に戻る
          </button>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-page flex-1 flex-col gap-4 px-4 pt-5 pb-8">
        <QuestionMeta question={question} />
        {view === "explanation" ? (
          <Explanation html={explanationHtml} />
        ) : (
          <QuestionBody
            question={question}
            selected={selected}
            result={{ correct: false, answer }}
            disabled
          />
        )}
      </main>
      <div className="sticky bottom-0 border-t border-border bg-bg">
        <div className="mx-auto max-w-page px-4 py-3">
          <ViewToggle view={view} onChange={setView} />
        </div>
      </div>
    </div>
  );
}
