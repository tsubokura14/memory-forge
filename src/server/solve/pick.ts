// 出す問題の選び方と、start に添える数。データベースは使わない（Setup の画面からも読む）

export type Order = "in-order" | "random" | "lowest-accuracy";
export type Count = "all" | 5 | 10 | 20;
// 画面の すべて・未出題・復習・間違い
export type Target = "all" | "unanswered" | "answered" | "wrong";

// id は questions.id。取り込んだ順に増える。lastCorrect は最後の答えが正解か（null は一度も答えていない）
export type Candidate = {
  id: number;
  correctCount: number;
  answerCount: number;
  lastCorrect: boolean | null;
};

// 0問のときの案内は、受け入れ条件の順に1つだけ（startNotice）。
// flagged：全部に印。unanswered-lowest：未出題×苦手な順。no-unanswered・no-answered・no-wrong：対象で絞ると0問。
// unanswered：すべて×苦手な順で解いた問題がない（名前は対象を足す前のまま）
export type Notice =
  | "none"
  | "few"
  | "flagged"
  | "unanswered-lowest"
  | "no-unanswered"
  | "no-answered"
  | "no-wrong"
  | "unanswered";

// 先に対象で絞り、そのあとに並べて数で切る（順番と問題数は、絞ったあとの問題に使う）。
// 乱数は、テストで並びを決められるように引数で受け取る
export function pickQuestions<T extends Candidate>(
  candidates: T[],
  target: Target,
  order: Order,
  count: Count,
  random: () => number = Math.random,
): T[] {
  const byId = candidates
    .filter((q) => inTarget(q, target))
    .toSorted((a, b) => a.id - b.id);
  const ordered =
    order === "in-order"
      ? byId
      : order === "random"
        ? shuffle(byId, random)
        : lowestAccuracyFirst(byId, random);
  return count === "all" ? ordered : ordered.slice(0, count);
}

// 間違いは最後の答えで見る。スキップも不正解として記録しているので入る
function inTarget(q: Candidate, target: Target): boolean {
  switch (target) {
    case "all":
      return true;
    case "unanswered":
      return q.answerCount === 0;
    case "answered":
      return q.answerCount > 0;
    case "wrong":
      return q.lastCorrect === false;
  }
}

// 一度も解いていない問題は出さない（復習に使うため）。同じ正答率の問題は、その中で混ぜる
function lowestAccuracyFirst<T extends Candidate>(
  candidates: T[],
  random: () => number,
): T[] {
  const answered = candidates
    .filter((q) => q.answerCount > 0)
    .toSorted(compareAccuracy);
  const result: T[] = [];
  let group: T[] = [];
  for (const q of answered) {
    if (group.length > 0 && compareAccuracy(group[0], q) !== 0) {
      result.push(...shuffle(group, random));
      group = [];
    }
    group.push(q);
  }
  result.push(...shuffle(group, random));
  return result;
}

// 割り算の小数で比べると、1/2 と 2/4 が同じにならないことがあるので、掛け算で比べる
function compareAccuracy(a: Candidate, b: Candidate): number {
  return a.correctCount * b.answerCount - b.correctCount * a.answerCount;
}

// Fisher–Yates
function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// start に添える数と、案内の種類。stats は、選んだ Topic（All なら全部）の印のない問題の数・解いた問題の数・
// 最後の答えが正解の問題の数と、印の付いた問題の数。pickQuestions と同じ絞り方を、数の上でする。
// 文言（Topic の名前か Subject の名前か）は画面で決める
export function startNotice(
  stats: TopicTotals,
  target: Target,
  order: Order,
  count: Count,
): { count: number; notice: Notice } {
  // 0問の理由が重なるときは、いちばん根っこの理由を1つだけ出す（直す手がかりにするため）。
  // 全部に印 → 未出題×苦手な順（正答率がないので必ず0問） → 対象で絞ると0問 → すべて×苦手な順で解いた問題がない
  if (stats.total === 0 && stats.flagged > 0) {
    return { count: 0, notice: "flagged" };
  }
  if (target === "unanswered" && order === "lowest-accuracy") {
    return { count: 0, notice: "unanswered-lowest" };
  }
  const targeted = targetCount(stats, target);
  if (targeted === 0 && target !== "all") {
    return { count: 0, notice: emptyTarget[target] };
  }
  // 苦手な順は、絞ったあとの問題のうち解いた問題だけ。復習・間違いは絞ったあとがどれも解いた問題なので減らない
  const available =
    order === "lowest-accuracy" && target === "all" ? stats.answered : targeted;
  if (available === 0 && order === "lowest-accuracy") {
    return { count: 0, notice: "unanswered" };
  }
  if (count === "all" || available >= count) {
    return { count: count === "all" ? available : count, notice: "none" };
  }
  return { count: available, notice: "few" };
}

const emptyTarget = {
  unanswered: "no-unanswered",
  answered: "no-answered",
  wrong: "no-wrong",
} as const satisfies Record<Exclude<Target, "all">, Notice>;

// 対象で絞ったあとの、印のない問題の数
function targetCount(stats: TopicTotals, target: Target): number {
  switch (target) {
    case "all":
      return stats.total;
    case "unanswered":
      return stats.total - stats.answered;
    case "answered":
      return stats.answered;
    case "wrong":
      return stats.answered - stats.correct;
  }
}

type TopicTotals = {
  total: number;
  answered: number;
  correct: number;
  flagged: number;
};

// 選んだ Topic（null は All で、全部の Topic を足す）の、問題の数・解いた問題の数・最後の答えが正解の問題の数・印の付いた問題の数。
// Topic は Subject の問題を重ならずに分けるので、全部の Topic を足せば Subject 全体の数になる
export function topicStats(
  topics: ({ name: string } & TopicTotals)[],
  topic: string | null,
): TopicTotals {
  const chosen =
    topic === null ? topics : topics.filter((t) => t.name === topic);
  return {
    total: chosen.reduce((sum, t) => sum + t.total, 0),
    answered: chosen.reduce((sum, t) => sum + t.answered, 0),
    correct: chosen.reduce((sum, t) => sum + t.correct, 0),
    flagged: chosen.reduce((sum, t) => sum + t.flagged, 0),
  };
}
