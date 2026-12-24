"use client";

import { Banner } from "@/components/banner";
import { Button } from "@/components/button";
import {
  MasteryAccuracy,
  MasteryCounts,
  MasteryLegend,
  MasteryLine,
} from "@/components/mastery";
import { RadioList } from "@/components/radio-list";
import { Segmented } from "@/components/segmented";
import {
  type Count,
  type Notice,
  type Order,
  type Target,
  startNotice,
  topicStats,
} from "@/server/solve/pick";
import { mastery } from "@/server/mastery/mastery";
import type { Setup } from "@/server/solve/setup";

const TARGETS: { value: Target; label: string }[] = [
  { value: "all", label: "すべて" },
  { value: "unanswered", label: "未出題" },
  { value: "answered", label: "復習" },
  { value: "wrong", label: "間違い" },
];

const ORDERS: { value: Order; label: string }[] = [
  { value: "in-order", label: "順番どおり" },
  { value: "random", label: "ばらばら" },
  { value: "lowest-accuracy", label: "苦手な順" },
];

const COUNTS: { value: Count; label: string }[] = [
  { value: "all", label: "すべて" },
  { value: 5, label: "5問" },
  { value: 10, label: "10問" },
  { value: 20, label: "20問" },
];

// 選び方。topic の null は All。Solve から戻ったときに残すため、study.tsx が持つ
export type Choices = {
  topic: string | null;
  target: Target;
  order: Order;
  count: Count;
};

export function SetupForm({
  setup,
  choices,
  onChange,
  onStart,
  failed,
}: {
  setup: Setup;
  choices: Choices;
  onChange: (choices: Choices) => void;
  onStart: () => void;
  // 問題を読めなかったとき。もう一度読み込むは解きはじめると同じ
  failed: boolean;
}) {
  const { topic, target, order, count } = choices;
  const stats = topicStats(setup.topics, topic);
  const start = startNotice(stats, target, order, count);
  // 出せる問題がない理由は、All のときは、Topic の名前の代わりに科目の名前で出す
  const scope = topic ?? setup.name;

  const reason = noneReason(start.notice, scope, stats.flagged);
  const hasFlagged = setup.topics.some((t) => t.flagged > 0);

  return (
    <>
      <div className="mb-1.5 flex items-start justify-between gap-3 short:mb-1">
        <FieldLabel>Topic</FieldLabel>
        <MasteryLegend flagged={hasFlagged} />
      </div>
      <RadioList
        label="Topic"
        options={[
          // 最初に選ばれているので、スマホの幅で一覧を送らなくても見えるように、一番上に置く
          {
            value: null,
            label: "All",
            strong: true,
            ...masteryParts(topicStats(setup.topics, null)),
          },
          ...setup.topics.map((t) => ({
            value: t.name,
            label: t.name,
            ...masteryParts(t),
          })),
        ]}
        value={topic}
        onChange={(value) => onChange({ ...choices, topic: value })}
      />
      {/* 余った高さは、スマホの幅では一覧の下に、広い幅では「解きはじめる」の上に空ける */}
      <div className="flex flex-col gap-2 pt-3 max-sm:mt-auto sm:gap-3 sm:pt-6 sm:pb-9 short:gap-1 short:pt-2">
        <Field label="対象">
          <Segmented
            label="対象"
            fit="text-on-mobile"
            options={TARGETS}
            value={target}
            onChange={(value) => onChange({ ...choices, target: value })}
          />
        </Field>
        <Field label="順番">
          <Segmented
            label="順番"
            fit="text-on-mobile"
            options={ORDERS}
            value={order}
            onChange={(value) => onChange({ ...choices, order: value })}
          />
        </Field>
        <Field label="問題数">
          <Segmented
            label="問題数"
            fit="text-on-mobile"
            options={COUNTS}
            value={count}
            onChange={(value) => onChange({ ...choices, count: value })}
          />
        </Field>
        {start.notice === "few" && (
          <Note tone="surface">この選び方で出せるのは{start.count}問です</Note>
        )}
        {reason && <Note tone="warning">{reason}</Note>}
      </div>
      {/* 下に固定する操作。左右は、下を通る行の地（RadioList が外へ出す分）まで隠す。
          帯は、一覧が長くても見えるように、ここに置く */}
      <div className="sticky bottom-0 -mx-3 flex flex-col gap-3 bg-bg px-3 pt-3 pb-5 sm:mt-auto short:gap-2 short:pt-2 short:pb-3">
        {failed && (
          <Banner
            action={
              <Button
                variant="danger"
                size="banner"
                className="shrink-0"
                onClick={onStart}
              >
                もう一度読み込む
              </Button>
            }
          >
            問題を読み込めませんでした。
          </Banner>
        )}
        <Button size="lg" disabled={start.count === 0} onClick={onStart}>
          {start.count > 0 ? `${start.count}問を解きはじめる` : "解きはじめる"}
        </Button>
      </div>
    </>
  );
}

// 出せる問題がない理由。scope は、選んだ Topic（All なら科目）の名前
function noneReason(notice: Notice, scope: string, flagged: number) {
  switch (notice) {
    case "none":
    case "few":
      return null;
    case "unanswered-lowest":
      return "未出題の問題は、苦手な順では出せません。";
    case "no-unanswered":
      return `${scope} にはまだ解いていない問題がないので、出せる問題がありません。`;
    case "no-answered":
      return `${scope} にはまだ解いた問題がないので、出せる問題がありません。`;
    case "no-wrong":
      return `${scope} には最後に間違えた問題がないので、出せる問題がありません。`;
    case "unanswered":
      return `${scope} にはまだ解いた問題がないので、苦手な順では出せません。`;
    case "flagged":
      return `${scope} の ${flagged} 問すべてに不備があるので、出せる問題がありません。`;
  }
}

const NOTE_TONES = {
  surface: "bg-surface",
  warning: "bg-warning-soft text-warning",
};

// 選び方についての注意書き
function Note({
  tone,
  children,
}: {
  tone: keyof typeof NOTE_TONES;
  children: React.ReactNode;
}) {
  return (
    <p
      className={`rounded-sm px-4 py-2 text-center text-xs wrap-anywhere ${NOTE_TONES[tone]}`}
    >
      {children}
    </p>
  );
}

// 行の名前の下の線と数（不備の数つき）と、右の %
function masteryParts(stats: {
  total: number;
  answered: number;
  correct: number;
  flagged: number;
}) {
  const m = mastery(stats);
  return {
    description: (
      <span className="mt-1 flex flex-col gap-1.5">
        <MasteryLine mastery={m} />
        <MasteryCounts mastery={m} flagged={stats.flagged} />
      </span>
    ),
    aside: <MasteryAccuracy accuracy={m.accuracy} />,
  };
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <h2 className="text-xs font-bold text-muted">{children}</h2>;
}

// 横に並べたボタンと、その左の見出し
function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex items-center">
      <div className="w-12 shrink-0 sm:w-16">
        <FieldLabel>{label}</FieldLabel>
      </div>
      <div className="min-w-0 grow">{children}</div>
    </section>
  );
}
