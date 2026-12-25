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
