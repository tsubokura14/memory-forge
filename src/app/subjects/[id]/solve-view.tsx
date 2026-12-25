"use client";

import { Icon } from "@/components/icons";
import { unstable_rethrow } from "next/navigation";
import { useState } from "react";
import { useBackGuard } from "@/components/back-guard";
import { Banner } from "@/components/banner";
import { Button } from "@/components/button";
import { Dialog } from "@/components/dialog";
import { RootMark } from "@/components/root-mark";
import { SceneLayout } from "@/components/scene/scene-layout";
import { SolveNav } from "@/components/scene/solve-nav";
import type { AnswerResult } from "@/server/solve/answer";
import type { Outcome, Review } from "@/server/solve/result";
import type { SolveQuestion } from "@/server/solve/start";
import { solveTrail, type TrailStep, trailStep } from "@/server/solve/trail";
import { answerAction, flagAction, unflagAction } from "./actions";
import {
  BottomBar,
  Explanation,
  QuestionBody,
  QuestionMeta,
  ViewToggle,
} from "./question-view";
import { useReadingView } from "./use-reading-view";

// 1問ずつ解く。最後の問題の「結果を見る」・「飛ばす」で onComplete（1問ずつの結果を渡す）、やめるのダイアログの「やめる」で onQuit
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
  // 終えた問題の結果。保存できた答えと、飛ばした問題だけを足す（保存できなかった操作は数えない）。旗を付け外ししても変えない（advance のコメント）
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  // 絵の道のしるし。次へ進むときに足すので、答え合わせをしただけでは動かない
  const [steps, setSteps] = useState<TrailStep[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  // null の間は、まだ答えていない
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [view, changeView] = useReadingView(index);
  // 答えか旗を送っている間は、不備と下のボタンを押せない（二重に記録しないため）
  const [busy, setBusy] = useState(false);
  // 保存できなかった答え（何も選ばずに答え合わせしたら空）。「もう一度保存する」は同じ答えで送り直す。null なら失敗していない。
  // 答えと旗の失敗は別々に持ち、それぞれ自分の操作が通るか、次の問題に進むと消す。帯を出している間も、選び直し・submit・toggleFlag はできる
  const [failedAnswer, setFailedAnswer] = useState<string[] | null>(null);
  // 旗を保存できなかったか。失敗しても flagged は変わらないので、付ける・外すのどちらの失敗かは flagged で決まる
  const [flagFailed, setFlagFailed] = useState(false);
  const [quitting, setQuitting] = useState(false);
  // 選ばずに答え合わせの確認を開いているか
  const [confirming, setConfirming] = useState(false);
  // 今の問題に旗が付いているか（答える前でも答えたあとでも）。保存が通ってから変える
  const [flagged, setFlagged] = useState(false);

  const question = questions[index];
  const last = index === questions.length - 1;

  // 次の問題へ進む（「次の問題へ」「結果を見る」「飛ばす」）。旗が付いていれば、ここで今の問題の結果を flagged にする（答えていれば置き換え、飛ばすなら足す）。
  // 旗を押した時点で変えないのは、答えたときの結果を残しておけば、旗を取りやめたときに、付けなかったときと同じに数えられるため。
  // 前提（崩れたら見直す）：次へ進んだあとは、前の問題の旗を変えられない
  function advance() {
    const done = flagged
      ? [...outcomes.slice(0, index), outcomeOf(question, "flagged")]
      : outcomes;
    if (last) {
      onComplete(done);
      return;
    }
    setOutcomes(done);
    setSteps([...steps, trailStep(result)]);
    setIndex(index + 1);
    setSelected([]);
    setResult(null);
    setFailedAnswer(null);
    setFlagFailed(false);
    setFlagged(false);
  }

  function toggle(letter: string) {
    if (question.type !== "multiple") {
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
    setBusy(true);
    try {
      const answered = await answerAction(question.id, answer);
      setSelected(answer);
      setFailedAnswer(null);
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
      setFailedAnswer(answer);
    } finally {
      setBusy(false);
    }
  }

  // 旗を付ける・外す。記録と上の数は変えない
  async function toggleFlag() {
    setBusy(true);
    try {
      await (flagged ? unflagAction : flagAction)(question.id);
      setFlagFailed(false);
      setFlagged(!flagged);
    } catch (error) {
      unstable_rethrow(error);
      setFlagFailed(true);
    } finally {
      setBusy(false);
    }
  }

  // ダイアログが開いていれば閉じるだけ。どれも開いていなければ、移らずに「途中でやめますか？」を出す
  useBackGuard(true, () => {
    if (confirming) setConfirming(false);
    else setQuitting(!quitting);
  });

  return (
    <SceneLayout
      scene="solve"
      trail={solveTrail(steps, questions.length)}
      header={
        <SolveNav
          progress={{ ...counts, current: index + 1, total: questions.length }}
          onQuit={() => setQuitting(true)}
        />
      }
    >
      <RootMark name="data-solving" />
      <div className="flex flex-col gap-3 pt-6.5 pb-6 sm:pt-9 sm:pb-9">
        <QuestionMeta question={question}>
          <Button
            variant={flagged ? "flagged" : "flag"}
            size="flag"
            // 押せる面を大きくしても、上の行の高さと、印と文字の右の端は変えない
            className="-my-1.5 -mr-1 ml-auto flex items-center gap-1.5"
            aria-pressed={flagged}
            disabled={busy}
            onClick={toggleFlag}
          >
            <Icon name="flag" className="text-base leading-none" />
            不備
          </Button>
        </QuestionMeta>
        {flagFailed && (
          <SaveErrorBanner disabled={busy} onRetry={toggleFlag}>
            {flagged
              ? "不備を取りやめられませんでした。"
              : "不備にできませんでした。"}
          </SaveErrorBanner>
        )}
        {view === "explanation" && result ? (
          <Explanation html={result.explanationHtml} />
        ) : (
          <QuestionBody
            question={question}
            selected={selected}
            result={result}
            disabled={result !== null || busy}
            onToggle={toggle}
          />
        )}
        {failedAnswer && (
          <div className="mt-1">
            <SaveErrorBanner
              disabled={busy}
              onRetry={() => submit(failedAnswer)}
            >
              答えを保存できませんでした。
            </SaveErrorBanner>
          </div>
        )}
      </div>
      <BottomBar>
        {result ? (
          <>
            <div className="flex-1">
              <ViewToggle view={view} disabled={busy} onChange={changeView} />
            </div>
            <div className="flex-1">
              {/* 旗を送っている間に進むと、次の問題に旗が付いて見えてしまう */}
              <Button size="lg" disabled={busy} onClick={advance}>
                <span className="flex items-center justify-center gap-1">
                  {last ? "結果を見る" : "次の問題へ"}
                  <Icon name="arrow-right" className="text-base" />
                </span>
              </Button>
            </div>
          </>
        ) : (
          <>
            {flagged && (
              <div className="flex-1">
                <Button
                  variant="outline"
                  size="lg"
                  disabled={busy}
                  onClick={advance}
                >
                  飛ばす
                </Button>
              </div>
            )}
            <div className="flex-1">
              <Button
                size="lg"
                disabled={busy}
                onClick={() =>
                  selected.length === 0 ? setConfirming(true) : submit()
                }
              >
                答え合わせする
              </Button>
            </div>
          </>
        )}
      </BottomBar>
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
    </SceneLayout>
  );
}

function SaveErrorBanner({
  children,
  disabled,
  onRetry,
}: {
  children: React.ReactNode;
  disabled: boolean;
  onRetry: () => void;
}) {
  return (
    <Banner
      action={
        <Button
          variant="danger"
          size="banner"
          disabled={disabled}
          onClick={onRetry}
        >
          もう一度保存する
        </Button>
      }
    >
      {children}
    </Banner>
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

// 問題を受け取るまで。絵には1問目の場所だけを出し、紙に、問題の上の行・問題文・コード・選択肢の形の枠を点滅させる
export function SolveLoading({ total }: { total: number }) {
  return (
    <SceneLayout
      scene="solve"
      trail={solveTrail([], total)}
      header={<SolveNav />}
    >
      <div
        data-testid="solve-loading"
        className="flex animate-pulse flex-col gap-3 pt-6.5 pb-10 sm:pt-9"
      >
        <div className="h-4 w-40 rounded-sm bg-surface" />
        <div className="h-6 w-2/3 rounded-sm bg-surface" />
        <div className="mt-1 h-48 rounded-md bg-surface" />
        <div className="mt-2 flex flex-col gap-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-12 rounded-md bg-surface" />
          ))}
        </div>
      </div>
    </SceneLayout>
  );
}
