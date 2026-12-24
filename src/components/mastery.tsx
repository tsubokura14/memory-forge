import { Icon } from "@/components/icons";
import type { Mastery } from "@/server/mastery/mastery";

// 今の身についている具合の印。最後に正解した問題・最後に間違えた問題・まだ解いていない問題の丸。正解と不正解は MasteryLine の線と同じ色で塗り、まだは輪にする
const DOTS = {
  correct: { label: "正解", dot: "bg-mark" },
  wrong: { label: "不正解", dot: "bg-border-strong" },
  new: { label: "まだ", dot: "border border-muted" },
};
const KINDS = ["correct", "wrong", "new"] as const;

function Dot({ kind }: { kind: keyof typeof DOTS }) {
  return (
    <span
      aria-hidden
      className={`size-2 shrink-0 rounded-full ${DOTS[kind].dot}`}
    />
  );
}

// 一覧の見出しの行に1回だけ出す、印の意味。flagged は、不備のある問題があるときに、旗の意味も出す
export function MasteryLegend({ flagged }: { flagged: boolean }) {
  return (
    <p className="flex flex-wrap justify-end gap-x-2.5 text-xs text-muted">
      {KINDS.map((kind) => (
        <span key={kind} className="flex items-center gap-1.5">
          <Dot kind={kind} />
          {DOTS[kind].label}
        </span>
      ))}
      {flagged && (
        <span className="flex items-center gap-1 text-warning">
          <Icon name="flag" />
          不備は出題なし
        </span>
      )}
    </p>
  );
}

// 行に出す、印と数だけのもの。何の数かは、見出しの行の MasteryLegend と、読み上げの名前で伝える
export function MasteryCounts({
  mastery,
  flagged,
}: {
  mastery: Mastery;
  flagged: number;
}) {
  return (
    <span className="flex flex-wrap gap-x-4 text-xs text-muted tabular-nums">
      {KINDS.map((kind) => (
        <span key={kind} className="flex items-center gap-1.5">
          <Dot kind={kind} />
          <span className="sr-only">{DOTS[kind].label}</span> {mastery[kind]}
        </span>
      ))}
      {flagged > 0 && (
        <span className="flex items-center gap-1.5 text-warning">
          <Icon name="flag" />
          <span className="sr-only">不備</span> {flagged}
        </span>
      )}
    </span>
  );
}

// 身についた割合の線だけのもの。最後に正解した問題（mark）・最後に間違えた問題（border-strong）を全体に対する割合の幅で左から塗る。
// 割合は、呼ぶ側が文字か読み上げの名前でも伝える
export function MasteryLine({ mastery }: { mastery: Mastery }) {
  const all = mastery.correct + mastery.wrong + mastery.new;
  // 全部が不備で数える問題がないときは塗らない
  const width = (n: number) => `${all === 0 ? 0 : (n / all) * 100}%`;
  return (
    <span
      aria-hidden
      className="flex h-1.5 overflow-hidden rounded-full bg-border"
    >
      <span className="bg-mark" style={{ width: width(mastery.correct) }} />
      <span
        className="bg-border-strong"
        style={{ width: width(mastery.wrong) }}
      />
    </span>
  );
}

// 行の右に出す %。解いた問題がないときは「—」。TopicResultRow の % と同じ幅で右にそろえる
export function MasteryAccuracy({ accuracy }: { accuracy: number | null }) {
  return (
    <span className="w-10 shrink-0 text-right text-sm tabular-nums">
      {accuracy === null ? "—" : `${accuracy}%`}
    </span>
  );
}
