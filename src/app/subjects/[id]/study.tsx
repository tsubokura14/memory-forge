"use client";

import { unstable_rethrow, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useState } from "react";
import { signOutAction } from "@/app/(app)/actions";
import { AppBar } from "@/components/app-bar";
import { PageHeader } from "@/components/page-header";
import { SolveBar } from "@/components/solve-bar";
import { startNotice, topicStats } from "@/server/solve/pick";
import {
  type MissedQuestion,
  missedQuestions,
  type SessionResult,
  summarizeSession,
} from "@/server/solve/result";
import type { Setup } from "@/server/solve/setup";
import type { SolveQuestion } from "@/server/solve/start";
import { retryAction, startSessionAction } from "./actions";
import { BACK, KICKER, Main } from "./main";
import { ResultView } from "./result-view";
import { ReviewView } from "./review-view";
import { type Choices, SetupForm } from "./setup-form";
import { SolveSkeleton, SolveView } from "./solve-view";

// Setup・Solve・Result を、ブラウザの中の状態だけで切り替える（docs/design.md の「画面の中で切り替える手順は、隠れるときに最初に戻す」）
type Phase =
  // failed は、start で問題を読めなかったあと
  | { kind: "setup"; failed: boolean }
  // expected は、start に添えた数（読み込み中の上のバーに出す）
  | { kind: "loading"; expected: number }
  | { kind: "solving"; questions: SolveQuestion[] }
  // missed は Result の「間違えた問題」。見直しから戻っても同じ Result を出すため、review にも持ったままにする。
  // retryFailed は、解き直しの問題を読めなかったあと
  | {
      kind: "result";
      result: SessionResult;
      missed: MissedQuestion[];
      retryFailed?: boolean;
    }
  | {
      kind: "review";
      result: SessionResult;
      missed: MissedQuestion[];
      index: number;
    };

const INITIAL_CHOICES: Choices = {
  topic: null,
  target: "all",
  order: "in-order",
  count: 10,
};

export function Study({
  subjectId,
  setup,
}: {
  subjectId: number;
  setup: Setup;
}) {
  const router = useRouter();
  const [choices, setChoices] = useState<Choices>(INITIAL_CHOICES);
  const [phase, setPhase] = useState<Phase>({ kind: "setup", failed: false });

  // 隠れるときに、最初の選び方の Setup へ戻す（docs/design.md の「画面の中で切り替える手順は、隠れるときに最初に戻す」）
  useLayoutEffect(
    () => () => {
      setChoices(INITIAL_CHOICES);
      setPhase({ kind: "setup", failed: false });
    },
    [],
  );

  // 画面を切り替えたら、一番上から見せる（同じ URL のままなので、ブラウザはスクロールを戻さない）
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [phase.kind]);

  async function start() {
    const { topic, target, order, count } = choices;
    const expected = startNotice(
      topicStats(setup.topics, topic),
      target,
      order,
      count,
    );
    setPhase({ kind: "loading", expected: expected.count });
    let questions: SolveQuestion[];
    try {
      questions = await startSessionAction(
        subjectId,
        topic,
        target,
        order,
        count,
      );
    } catch (error) {
      unstable_rethrow(error);
      // サーバーにつながらないなど。理由は画面に出さない
      setPhase({ kind: "setup", failed: true });
      return;
    }
    // Setup を開いたあとに記録が変わり、出せる問題がなくなったときも、読めなかったときと同じにする
    if (questions.length === 0) {
      setPhase({ kind: "setup", failed: true });
      return;
    }
    setPhase({ kind: "solving", questions });
  }

  // 一覧の問題だけを、一覧の順で解き直す。読めなかったら、同じ Result のまま帯を出す
  async function retry(result: SessionResult, missed: MissedQuestion[]) {
    setPhase({ kind: "loading", expected: missed.length });
    let questions: SolveQuestion[];
    try {
      questions = await retryAction(missed.map((m) => m.review.question.id));
    } catch (error) {
      unstable_rethrow(error);
      questions = [];
    }
    if (questions.length === 0) {
      setPhase({ kind: "result", result, missed, retryFailed: true });
      return;
    }
    setPhase({ kind: "solving", questions });
  }

  function backToSetup() {
    setPhase({ kind: "setup", failed: false });
    // 答えた分で、Setup の解いた問題の数（lowest accuracy の start の数）が変わるので、読み直す。選び方は残る
    router.refresh();
  }

  if (phase.kind === "setup") {
    return (
      <>
        <AppBar signOutAction={signOutAction} />
        <Main>
          <PageHeader back={BACK} kicker={KICKER} title={setup.name} />
          <SetupForm
            setup={setup}
            choices={choices}
            onChange={setChoices}
            onStart={start}
            failed={phase.failed}
          />
        </Main>
      </>
    );
  }
  if (phase.kind === "loading") {
    return (
      <>
        <SolveBar
          correct={0}
          wrong={0}
          answered={0}
          current={1}
          total={phase.expected}
        />
        <SolveSkeleton />
      </>
    );
  }
  if (phase.kind === "review") {
    const { result, missed } = phase;
    return (
      <ReviewView
        missed={missed[phase.index]}
        onBack={() => setPhase({ kind: "result", result, missed })}
      />
    );
  }
  if (phase.kind === "result") {
    const { result, missed } = phase;
    return (
      <ResultView
        name={setup.name}
        result={result}
        missed={missed}
        retryFailed={phase.retryFailed ?? false}
        onTryAgain={backToSetup}
        onRetry={() => retry(result, missed)}
        onReview={(index) =>
          setPhase({ kind: "review", result, missed, index })
        }
      />
    );
  }
  return (
    <SolveView
      questions={phase.questions}
      onComplete={(outcomes) =>
        setPhase({
          kind: "result",
          result: summarizeSession(
            outcomes,
            setup.topics.map((t) => t.name),
          ),
          missed: missedQuestions(outcomes),
        })
      }
      onQuit={backToSetup}
    />
  );
}
