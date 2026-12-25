"use client";

import Link from "next/link";
import { signOutAction } from "@/app/(app)/actions";
import { Banner } from "@/components/banner";
import { Button, buttonClass } from "@/components/button";
import { Icon } from "@/components/icons";
import { MissedRow } from "@/components/missed-row";
import { SceneLayout } from "@/components/scene/scene-layout";
import { SceneNav } from "@/components/scene/scene-nav";
import { SceneVeil } from "@/components/scene/scene-veil";
import { TopicResultRow } from "@/components/topic-result-row";
import type { MissedQuestion, SessionResult } from "@/server/solve/result";
import { BottomBar } from "./question-view";

// 解き終わりの結果。「←」は置かず、下の「ホームへ戻る」と「もう一度解く」（間違えた問題があれば「間違えた問題を解き直す」）で移る。
// 間違えた問題の行を押すと onReview（何番目か）
export function ResultView({
  name,
  result,
  missed,
  retryFailed,
  onTryAgain,
  onRetry,
  onReview,
}: {
  name: string;
  result: SessionResult;
  missed: MissedQuestion[];
  // 解き直しの問題を読めなかったら、一覧の上に帯を出す
  retryFailed: boolean;
  onTryAgain: () => void;
  onRetry: () => void;
  onReview: (index: number) => void;
}) {
  const counted = result.accuracy !== null;
  return (
    <SceneLayout
      scene="result"
      header={
        <>
          <SceneNav signOutAction={signOutAction} />
          {/* 広い幅の右の余白は、紙が絵に重なる長さ（--scene-overlap の 28px）を足して、見えている絵の真ん中に置く */}
          <div className="relative px-5.5 text-center text-scene-text sm:pr-12.5">
            <div data-scene-shade />
            <div className="relative isolate mx-auto w-fit">
              <SceneVeil />
              <h1 className="text-base font-bold text-balance wrap-anywhere max-sm:line-clamp-2">
                {name} を解き終わりました
              </h1>
            </div>
          </div>
          <Score result={result} />
        </>
      }
    >
      <div className="flex flex-col pt-5 pb-6 sm:pt-9">
        <p className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <span className="text-lg font-bold tabular-nums">
            正答率 {counted ? `${result.accuracy}%` : "—"}
          </span>
          {result.incorrect > 0 && (
            <Count
              icon="x"
              color="text-danger"
              count={result.incorrect}
              label="不正解"
            />
          )}
          {result.flagged > 0 && (
            <Count
              icon="flag"
              color="text-warning"
              count={result.flagged}
              label="不備は数えない"
            />
          )}
        </p>
        {!counted && (
          <p className="mt-2 text-sm text-muted">
            すべて不備だったので、数える問題がありませんでした。
          </p>
        )}
        {missed.length > 0 && (
          <section className="mt-6 flex flex-col gap-1">
            {retryFailed && (
              <div className="mb-3">
                <Banner>問題を読み込めませんでした。</Banner>
              </div>
            )}
            <h2 id="missed-heading" className="text-xs font-bold text-muted">
              間違えた問題
            </h2>
            <ul
              aria-labelledby="missed-heading"
              className="divide-y divide-border"
            >
              {missed.map((m, i) => (
                <MissedRow
                  key={m.review.question.id}
                  text={m.review.question.text}
                  topic={m.topic}
                  onClick={() => onReview(i)}
                />
              ))}
            </ul>
          </section>
        )}
        {counted && (
          <section className="mt-7 flex flex-col gap-1">
            <h2 className="text-xs font-bold text-muted">Topic ごと</h2>
            <ul className="divide-y divide-border">
              {result.topics.map((topic) => (
                <TopicResultRow key={topic.name} topic={topic} />
              ))}
            </ul>
          </section>
        )}
      </div>
      <BottomBar>
        <div className="shrink-0 sm:flex-4">
          <Link
            href="/"
            className={`text-center ${buttonClass("outline", "lg")}`}
          >
            ホームへ戻る
          </Link>
        </div>
        <div className="flex-1 sm:flex-7">
          {/* 「間違えた問題を解き直す」が狭い幅でも1行に入るように、左右の余白を詰める */}
          <Button
            size="lg"
            className="max-lg:px-2"
            onClick={missed.length > 0 ? onRetry : onTryAgain}
          >
            {missed.length > 0 ? "間違えた問題を解き直す" : "もう一度解く"}
          </Button>
        </div>
      </BottomBar>
    </SceneLayout>
  );
}

// 絵の丸（src/components/scene/art/shapes.tsx の ScoreDisc。真ん中が幅の 50%・高さの 60%）の中の得点。
// @container は、文字の大きさの cqw を、丸と同じく絵の幅を基準にするため
function Score({ result }: { result: SessionResult }) {
  return (
    <div className="@container pointer-events-none absolute inset-0 text-scene-score">
      <p
        data-testid="score"
        className="absolute top-3/5 left-1/2 -translate-1/2 text-center text-score-label font-bold whitespace-nowrap tabular-nums"
      >
        {result.accuracy === null ? (
          <>
            <span className="mb-1 block text-score">—</span>{" "}
            {/* 640〜1024px では絵が狭く、1行だと丸からはみ出す */}
            <span className="sm:max-lg:block">数える</span>
            <span className="sm:max-lg:block">問題なし</span>
          </>
        ) : (
          <>
            <span className="mb-1 block text-score">{result.correct}</span>{" "}
            <span>/ {result.total}問 正解</span>
          </>
        )}
      </p>
    </div>
  );
}

// 不正解・不備の数
function Count({
  icon,
  color,
  count,
  label,
}: {
  icon: "x" | "flag";
  color: string;
  count: number;
  label: string;
}) {
  return (
    <span className="flex items-center gap-1 text-xs text-muted">
      <Icon name={icon} className={`text-base ${color}`} />
      <span className="mr-0.5 text-sm font-bold text-text tabular-nums">
        {count}
      </span>{" "}
      {label}
    </span>
  );
}
