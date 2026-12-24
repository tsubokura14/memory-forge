"use client";

import { Icon } from "@/components/icons";
import { Banner } from "@/components/banner";
import { Button } from "@/components/button";
import { MasteryAccuracy, MasteryBar } from "@/components/mastery";
import { RadioList } from "@/components/radio-list";
import { Segmented } from "@/components/segmented";
import {
  type Count,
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
  // All のときは、Topic の名前の代わりに Subject の名前で案内する
  const scope = topic ?? setup.name;

  return (
    <div className="flex flex-col gap-5 max-sm:grow max-sm:gap-2 short:gap-1">
      {/* スマホの幅では contents で section の箱をなくし、一覧を外側の縦並びの中で直に縮める。箱があると、余った高さが一覧の下に空く */}
      <section className="flex flex-col gap-2 max-sm:contents">
        <FieldLabel>Topic</FieldLabel>
        <RadioList
          label="Topic"
          fitScreen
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
      </section>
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
      <div className="flex flex-col gap-3 max-sm:pt-1 short:gap-2">
        {/* スマホの幅では、注意書きがないときも間を空け、解きはじめるを上のボタンの並びから離す */}
        <div className="flex flex-col gap-3 sm:empty:hidden short:gap-1">
          {stats.flagged > 0 && start.count > 0 && (
            <p className="flex items-center gap-1 text-xs text-muted">
              <span className="flex items-center gap-0.5 text-warning">
                <Icon name="flag" className="text-sm leading-none" />
                {stats.flagged}
              </span>{" "}
              問は不備があるので出しません
            </p>
          )}
          {start.notice === "few" && (
            <p className="text-xs text-muted">
              {scope} で出せるのは {start.count} 問だけです。
            </p>
          )}
          {start.notice === "unanswered-lowest" && (
            <Warning>未出題の問題は、苦手な順では出せません。</Warning>
          )}
          {start.notice === "no-unanswered" && (
            <Warning>
              {scope}{" "}
              にはまだ解いていない問題がないので、出せる問題がありません。
            </Warning>
          )}
          {start.notice === "no-answered" && (
            <Warning>
              {scope} にはまだ解いた問題がないので、出せる問題がありません。
            </Warning>
          )}
          {start.notice === "no-wrong" && (
            <Warning>
              {scope} には最後に間違えた問題がないので、出せる問題がありません。
            </Warning>
          )}
          {start.notice === "unanswered" && (
            <Warning>
              {scope} にはまだ解いた問題がないので、苦手な順では出せません。
            </Warning>
          )}
          {start.notice === "flagged" && (
            <Warning>
              {scope} の {stats.flagged}{" "}
              問すべてに不備があるので、出せる問題がありません。
            </Warning>
          )}
          {failed && (
            <Banner
              action={
                <Button
                  variant="danger"
                  size="banner"
                  className="max-sm:shrink-0"
                  onClick={onStart}
                >
                  もう一度読み込む
                </Button>
              }
            >
              問題を読み込めませんでした。
            </Banner>
          )}
        </div>
        <Button size="lg" disabled={start.count === 0} onClick={onStart}>
          {start.count > 0 ? `${start.count}問を解きはじめる` : "解きはじめる"}
        </Button>
      </div>
    </div>
  );
}

// 選び方のせいで解きはじめられないときの注意書き
function Warning({ children }: { children: React.ReactNode }) {
  return <p className="text-xs text-warning">{children}</p>;
}

// 行の名前の下の線と数（印の数つき）と、右の %
function masteryParts(stats: {
  total: number;
  answered: number;
  correct: number;
  flagged: number;
}) {
  const m = mastery(stats);
  return {
    description: <MasteryBar mastery={m} flagged={stats.flagged} />,
    aside: <MasteryAccuracy accuracy={m.accuracy} />,
  };
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <h2 className="text-xs font-bold text-muted">{children}</h2>;
}

// 横に並べたボタンと、その見出し。スマホの幅では、見出しを左に置いて1行にする
function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2 max-sm:flex-row max-sm:items-center max-sm:gap-0">
      <div className="max-sm:w-12 max-sm:shrink-0">
        <FieldLabel>{label}</FieldLabel>
      </div>
      <div className="max-sm:grow">{children}</div>
    </section>
  );
}
