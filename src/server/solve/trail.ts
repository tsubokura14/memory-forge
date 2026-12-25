// 解く画面の絵の、道の上のしるしと今いる場所の決まり。データベースは使わない（解く画面がブラウザで呼ぶ）

// 終えた問題1つ分。旗を付けて答えた問題は、答えの正解・不正解にする（絵の上の正解・不正解の数と合わせるため）。
// Result に渡す Outcome は、旗を付けると flagged になり、正解・不正解が残らないので使えない
export type TrailStep = "correct" | "incorrect" | "skipped";

// t は、道の上の場所。0（道の始まり）〜1（終わり）。絵の中の位置に直すのは、道の形を持つテーマの絵（src/components/scene/art/）
export type TrailMark = {
  // 何番目の問題か（0から）
  index: number;
  kind: "correct" | "incorrect";
  t: number;
};

export type SolveTrail = {
  marks: TrailMark[];
  // 今いる場所の t
  here: number;
  // この回の問題の数。しるしの間の長さや、まだの問題の場所を、絵の側で決めるため
  total: number;
};

// これより多いと、しるしどうしが詰まって見分けられない
export const MAX_MARKED_QUESTIONS = 12;

// 次へ進むときに、今の問題を TrailStep にする。answer は答え合わせの結果で、答えずに進んだら null
export function trailStep(answer: { correct: boolean } | null): TrailStep {
  if (!answer) return "skipped";
  return answer.correct ? "correct" : "incorrect";
}

// steps は終えた問題（解いた順）、total はこの回の問題の数。今いる場所は、終えた問題の次（今の問題）にする
export function solveTrail(steps: TrailStep[], total: number): SolveTrail {
  const tOf = (index: number) => (index + 0.5) / total;
  const marks =
    total > MAX_MARKED_QUESTIONS
      ? []
      : steps.flatMap((kind, index) =>
          kind === "skipped" ? [] : [{ index, kind, t: tOf(index) }],
        );
  return { marks, here: tOf(steps.length), total };
}

// 祭りの夜の、ひもに並ぶちょうちんの場所。lit は灯り、unlit は消えたちょうちん、ahead はまだの場所の点。
// 今いる場所は、大きいちょうちんを別に描くので入れない
export type LanternSlot = { t: number; kind: "lit" | "unlit" | "ahead" };

// 13問からの、ひもに並べる場所の数
const LANTERN_SLOTS = 10;
// 今いる場所の大きいちょうちんと、小さいちょうちんが重なる間。ちょうちんの幅（src/components/scene/art/festival.tsx）を道の長さで割り、すき間を足した値
const LANTERN_OVERLAP = 0.04;

// 12問までは1問に1つで、正解を灯し、不正解を消し、飛ばした問題は空ける。
// 13問からは決まった数の場所を置き、問題ごとの正解・不正解ではなく、進んだ割合まで灯す
export function lanternSlots({
  marks,
  here,
  total,
}: SolveTrail): LanternSlot[] {
  const placesOf = (count: number) =>
    Array.from({ length: count }, (_, index) => (index + 0.5) / count);
  if (total > MAX_MARKED_QUESTIONS) {
    return placesOf(LANTERN_SLOTS)
      .filter((t) => Math.abs(t - here) >= LANTERN_OVERLAP)
      .map((t) => ({ t, kind: t < here ? "lit" : "ahead" }));
  }
  return [
    ...marks.map(({ t, kind }) => ({
      t,
      kind: kind === "correct" ? ("lit" as const) : ("unlit" as const),
    })),
    ...placesOf(total)
      .filter((t) => t > here)
      .map((t) => ({ t, kind: "ahead" as const })),
  ];
}
