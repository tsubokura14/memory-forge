"use client";

import { Icon } from "@/components/icons";
import { unstable_rethrow } from "next/navigation";
import { useState } from "react";
import { useBackGuard } from "@/components/back-guard";
import { Banner } from "@/components/banner";
import { Button } from "@/components/button";
import { Choice, type ChoiceMark } from "@/components/choice";
import { Dialog } from "@/components/dialog";
import { RichText } from "@/components/rich-text";
import { RootMark } from "@/components/root-mark";
import { SolveBar } from "@/components/solve-bar";
import { choiceLetter } from "@/server/import/validate";
import type { AnswerResult } from "@/server/solve/answer";
import type { Outcome, Review } from "@/server/solve/result";
import type { SolveQuestion } from "@/server/solve/start";
import { answerAction, flagAction } from "./actions";

// 保存できなかった操作。「もう一度保存する」は同じ中身で送り直す（selected は、何も選ばずに答え合わせしたら空）
type Failed = { kind: "submit"; selected: string[] } | { kind: "flag" };

// 1問ずつ解く。最後の問題の「結果を見る」・答える前の不備で onComplete（1問ずつの結果を渡す）、やめるのダイアログの「やめる」で onQuit
export function SolveView({
  questions,
  onComplete,
  onQuit,
}: {
  questions: SolveQuestion[];
  onComplete: (outcomes: Outcome[]) => void;
  onQuit: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [counts, setCounts] = useState({ correct: 0, wrong: 0 });
  // 保存できた答えだけを足す（保存できなかった操作は数えない）
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  // null の間は、まだ答えていない
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [view, setView] = useState<"question" | "explanation">("question");
  // 答えを送っている間は、下のボタンを押せない（二重に記録しないため）
  const [busy, setBusy] = useState(false);
  // 帯を出している間も、選び直し・submit・flag はできる。送る操作のどれかが通るか、次の問題に進むと消す
  const [failed, setFailed] = useState<Failed | null>(null);
  const [quitting, setQuitting] = useState(false);
  // 選ばずに答え合わせの確認を開いているか
  const [confirming, setConfirming] = useState(false);
  // 答えたあとに、今の問題へ印を付けたか
  const [flagged, setFlagged] = useState(false);
  // 答える前に印を付けた問題の ID。次の操作（選ぶ・submit・flag）で消す
  const [notice, setNotice] = useState<string | null>(null);

  const question = questions[index];
  const multiple = question.type === "multiple";
  const last = index === questions.length - 1;

  // 答える前の flag は、足したばかりの結果がまだ outcomes に入っていないので、渡して使う
  function advance(done = outcomes) {
    if (last) {
      onComplete(done);
      return;
    }
    setIndex(index + 1);
    setSelected([]);
    setResult(null);
    setView("question");
    setFailed(null);
    setFlagged(false);
  }

  function toggle(letter: string) {
    setNotice(null);
    if (!multiple) {
      setSelected([letter]);
      return;
    }
    setSelected(
      selected.includes(letter)
        ? selected.filter((l) => l !== letter)
        : [...selected, letter],
    );
  }

  // 保存できなかったときは、数を進めずに帯を出す
  async function submit(answer = selected) {
    setNotice(null);
    setBusy(true);
    try {
      const answered = await answerAction(question.id, answer);
      setSelected(answer);
      setFailed(null);
      setResult(answered);
      setOutcomes([
        ...outcomes,
        outcomeOf(question, answered.correct ? "correct" : "incorrect", {
          question,
          selected: answer,
          answer: answered.answer,
          explanationHtml: answered.explanationHtml,
        }),
      ]);
      setCounts((c) =>
        answered.correct
          ? { ...c, correct: c.correct + 1 }
          : { ...c, wrong: c.wrong + 1 },
      );
    } catch (error) {
      unstable_rethrow(error);
      setFailed({ kind: "submit", selected: answer });
    } finally {
      setBusy(false);
    }
  }

  // 答える前は、答えていないので記録も上の数も増やさず、次の問題に進む（問題の誤りは、解いた人の間違いではないため）。
  // 答えたあとは、その問題の結果だけを flagged に置き換え、上の数と記録はそのままにする
  async function flag() {
    setNotice(null);
    setBusy(true);
    try {
      await flagAction(question.id);
      setFailed(null);
      const flaggedOutcome = outcomeOf(question, "flagged");
      if (result) {
        setOutcomes([...outcomes.slice(0, -1), flaggedOutcome]);
        setFlagged(true);
      } else {
        const done = [...outcomes, flaggedOutcome];
        setOutcomes(done);
        setNotice(question.questionId);
        advance(done);
      }
    } catch (error) {
      unstable_rethrow(error);
      setFailed({ kind: "flag" });
    } finally {
      setBusy(false);
    }
  }

  function retry() {
    if (failed?.kind === "submit") submit(failed.selected);
    else flag();
  }

  // ダイアログが開いていれば閉じるだけ。どれも開いていなければ、移らずに「途中でやめますか？」を出す
  useBackGuard(true, () => {
    if (confirming) setConfirming(false);
    else setQuitting(!quitting);
  });

  const failedBanner = failed && (
    <Banner
      action={
        <Button variant="danger" disabled={busy} onClick={retry}>
          もう一度保存する
        </Button>
      }
    >
      {failed.kind === "flag"
        ? "不備にできませんでした。"
        : "答えを保存できませんでした。"}
    </Banner>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <RootMark name="data-solving" />
      <SolveBar
        correct={counts.correct}
        wrong={counts.wrong}
        answered={outcomes.length}
        current={index + 1}
        total={questions.length}
        onQuit={() => setQuitting(true)}
      />
      <main className="mx-auto flex w-full max-w-page flex-1 flex-col gap-4 px-4 pt-5 pb-8">
        {notice && (
          <Banner tone="warning">
            <span className="flex items-center gap-1">
              <Icon name="flag" className="text-base leading-none" />
              <span>{`${notice} を不備にしました。記録せずに次へ進みました。`}</span>
            </span>
          </Banner>
        )}
        <div className="flex items-center gap-2 text-xs text-muted">
          <span className="rounded-sm bg-surface px-1.5 py-0.5">
            {multiple ? "すべて選ぶ" : "1つ選ぶ"}
          </span>
          <span>{question.topic}</span>
          <span>{question.questionId}</span>
          {/* flagged のあとは押しても何もしない（Solve では外せないため）。押せない見た目にはしない */}
          <Button
            variant={flagged ? "flagged" : "flag"}
            size="sm"
            className="ml-auto flex items-center gap-1"
            disabled={busy}
            onClick={flagged ? undefined : flag}
          >
            <Icon name="flag" className="text-base leading-none" />
            {flagged ? "印を付けた" : "不備"}
          </Button>
        </div>
        {view === "explanation" && result ? (
          <>
            <section className="flex flex-col gap-2 rounded-md border border-border bg-bg p-4">
              <h2 className="text-xs text-muted">解説</h2>
              <RichText html={result.explanationHtml} body="explanation" />
            </section>
            {failedBanner}
          </>
        ) : (
          <>
            <RichText html={question.textHtml} body="question" />
            {result && (
              <ResultBanner correct={result.correct} answer={result.answer} />
            )}
            <div className="flex items-center gap-3 text-xs text-muted">
              <span>
                {multiple
                  ? "当てはまるものをすべて選んでください"
                  : "1つ選んでください"}
              </span>
              <span className="h-px flex-1 bg-border" />
            </div>
            <div className="flex flex-col gap-2">
              {question.choicesHtml.map(({ html, hasCode }, i) => {
                const letter = choiceLetter(i);
                return (
                  <Choice
                    key={letter}
                    letter={letter}
                    html={html}
                    hasCode={hasCode}
                    multiple={multiple}
                    selected={selected.includes(letter)}
                    mark={
                      result
                        ? markOf(letter, result.answer, selected)
                        : undefined
                    }
                    disabled={result !== null || busy}
                    onClick={() => toggle(letter)}
                  />
                );
              })}
            </div>
            {failedBanner}
          </>
        )}
      </main>
      {/* fixed でなく sticky にして、問題が長いときも、最後の選択肢がバーの下に隠れないようにする */}
      <div className="sticky bottom-0 border-t border-border bg-bg">
        <div className="mx-auto flex max-w-page flex-col gap-2 px-4 py-3">
          {result ? (
            <div className="flex gap-2">
              <div className="flex-1">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() =>
                    setView(view === "question" ? "explanation" : "question")
                  }
                >
                  {view === "question" ? "解説を見る" : "問題に戻る"}
                </Button>
              </div>
              <div className="flex-1">
                {/* 印を送っている間に進むと、次の問題の結果を置き換えてしまう */}
                <Button size="lg" disabled={busy} onClick={() => advance()}>
                  <span className="flex items-center justify-center gap-1">
                    {last ? "結果を見る" : "次の問題へ"}
                    <Icon name="arrow-right" className="text-base" />
                  </span>
                </Button>
              </div>
            </div>
          ) : (
            <Button
              size="lg"
              disabled={busy}
              onClick={() =>
                selected.length === 0 ? setConfirming(true) : submit()
              }
            >
              答え合わせする
            </Button>
          )}
        </div>
      </div>
      <Dialog
        open={quitting}
        title="途中でやめますか？"
        description="ここまでの答えは残ります。"
        onCancel={() => setQuitting(false)}
        actions={
          <>
            <Button variant="outline" onClick={() => setQuitting(false)}>
              続ける
            </Button>
            <Button onClick={onQuit}>やめる</Button>
          </>
        }
      />
      {/* 開いたときは、ブラウザが最初のボタンの「選択に戻る」を選んだ状態にする（<dialog> の showModal） */}
      <Dialog
        open={confirming}
        title="選ばずに答え合わせしますか？"
        description="答えを選んでいません。このまま答え合わせすると、不正解として記録します。"
        onCancel={() => setConfirming(false)}
        actions={
          <>
            <Button variant="outline" onClick={() => setConfirming(false)}>
              選択に戻る
            </Button>
            <Button
              onClick={() => {
                // 保存できなかったときの帯が見えるように、先に閉じてから送る
                setConfirming(false);
                submit([]);
              }}
            >
              答え合わせする
            </Button>
          </>
        }
      />
    </div>
  );
}

function outcomeOf(
  question: SolveQuestion,
  outcome: Outcome["outcome"],
  review?: Review,
): Outcome {
  return {
    topic: question.topic,
    outcome,
    correctBefore: question.correctBefore,
    review,
  };
}

// 答えたあとの選択肢の見え方。Solve と見直し（review-view.tsx）で使う
export function markOf(
  letter: string,
  answer: string[],
  selected: string[],
): ChoiceMark {
  const isAnswer = answer.includes(letter);
  const isSelected = selected.includes(letter);
  if (isAnswer) return isSelected ? "hit" : "missed";
  return isSelected ? "wrong" : null;
}

// 正解は success の「正解」、不正解は danger の「不正解。答えは B」（複数選択は「A, B」）
export function ResultBanner({
  correct,
  answer,
}: {
  correct: boolean;
  answer: string[];
}) {
  return (
    <Banner tone={correct ? "success" : "danger"}>
      <span className="flex items-center gap-1">
        <Icon name={correct ? "check" : "x"} className="text-base" />
        <span>{correct ? "正解" : `不正解。答えは ${answer.join(", ")}`}</span>
      </span>
    </Banner>
  );
}

// docs/ui.md の「読み込み中」。問題の上の行・問題文・コード・選択肢の形の枠を点滅させる
export function SolveSkeleton() {
  return (
    <main className="mx-auto max-w-page px-4 pt-6 pb-10">
      <div
        data-testid="solve-loading"
        className="flex animate-pulse flex-col gap-4"
      >
        <div className="h-4 w-40 rounded-sm bg-surface" />
        <div className="h-6 w-2/3 rounded-sm bg-surface" />
        <div className="h-48 rounded-md border border-border bg-surface" />
        <div className="flex flex-col gap-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div
              key={i}
              className="h-12 rounded-md border border-border bg-surface"
            />
          ))}
        </div>
      </div>
    </main>
  );
}
