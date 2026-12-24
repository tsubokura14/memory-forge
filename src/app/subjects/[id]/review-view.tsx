"use client";

import { useState } from "react";
import { useBackGuard } from "@/components/back-guard";
import { SceneLayout } from "@/components/scene/scene-layout";
import { ReviewNav } from "@/components/scene/solve-nav";
import type { MissedQuestion } from "@/server/solve/result";
import {
  BottomBar,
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
    <SceneLayout scene="review" header={<ReviewNav onBack={onBack} />}>
      <div className="flex flex-col gap-4 pt-7 pb-8 sm:pt-9">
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
      </div>
      <BottomBar>
        <ViewToggle view={view} onChange={setView} />
      </BottomBar>
    </SceneLayout>
  );
}
