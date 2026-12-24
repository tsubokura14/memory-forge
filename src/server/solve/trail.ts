// 解く画面の絵の、道の上のしるしと月（今いる場所）の決まり。データベースは使わない（解く画面がブラウザで呼ぶ）

// 終えた問題1つ分。旗を付けて答えた問題は、答えの正解・不正解にする（絵の上の正解・不正解の数と合わせるため）。
// Result に渡す Outcome は、旗を付けると flagged になり、正解・不正解が残らないので使えない
export type TrailStep = "correct" | "incorrect" | "skipped";

// 絵の中の位置。x は絵の幅、y は絵の高さに対する割合（0〜1）。絵の大きさを測らずに % で置くため
export type TrailPoint = { x: number; y: number };

export type TrailMark = TrailPoint & {
  // 何番目の問題か（0から）
  index: number;
  kind: "correct" | "incorrect";
};

// これより多いと、しるしどうしが詰まって見分けられない
const MAX_MARKED_QUESTIONS = 12;

// 次へ進むときに、今の問題を TrailStep にする。answer は答え合わせの結果で、答えずに進んだら null
export function trailStep(answer: { correct: boolean } | null): TrailStep {
  if (!answer) return "skipped";
  return answer.correct ? "correct" : "incorrect";
}

// 道の上の位置。t は 0（左の端）〜1（右の端）。横は、幅 390 の絵で左右を 28 ずつ空ける
export function trailPoint(t: number): TrailPoint {
  return {
    x: (28 + 334 * t) / 390,
    y: 0.78 - 0.42 * Math.sin(Math.PI * t),
  };
}

// steps は終えた問題（解いた順）、total はこの回の問題の数。月は、終えた問題の次（今の問題）の場所に置く
export function solveTrail(
  steps: TrailStep[],
  total: number,
): { marks: TrailMark[]; moon: TrailPoint } {
  const pointOf = (index: number) => trailPoint((index + 0.5) / total);
  const marks =
    total > MAX_MARKED_QUESTIONS
      ? []
      : steps.flatMap((kind, index) =>
          kind === "skipped" ? [] : [{ index, kind, ...pointOf(index) }],
        );
  return { marks, moon: pointOf(steps.length) };
}
