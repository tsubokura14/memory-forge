import { and, count as countRows, eq, sql } from "drizzle-orm";
import { db } from "@/server/db/client";
import { answers, questions } from "@/server/db/schema";
import type { QuestionType } from "@/server/import/validate";
import { lastAnswer } from "@/server/mastery/last-answer";
import {
  type RenderedChoice,
  renderChoice,
  renderQuestionText,
} from "@/server/questions/render";
import { type Count, type Order, pickQuestions, type Target } from "./pick";

// 解く画面に渡す問題。正解と解説は、答え合わせのあとに返す（answer.ts）。選択肢はファイルの順のまま
export type SolveQuestion = {
  id: number;
  questionId: string;
  topic: string;
  type: QuestionType;
  text: string;
  choices: string[];
  // 画面に出す HTML（render.ts。docs/design.md の「問題文・選択肢・解説の表示」）
  textHtml: string;
  choicesHtml: RenderedChoice[];
  // start の時点の記録に、一度でも正解があるか（解き終わりの結果で「前は正解したのに今回間違えた」を見分ける）。
  // 1つの回に同じ問題は2回出ないので、解いている間に足した記録はこの問題の判定に混ざらない
  correctBefore: boolean;
};

// 解く画面に渡す問題にするために取り出す列（retry.ts も使う）。correctCount は answers を left join して数える
export const solveColumns = {
  id: questions.id,
  questionId: questions.questionId,
  topic: questions.topic,
  type: questions.type,
  text: questions.text,
  choices: questions.choices,
  correctCount: sql<number>`count(*) filter (where ${answers.correct})`.mapWith(
    Number,
  ),
};

// topic が null なら、その Subject の全部の Topic（All）。呼んだ時点の記録で対象を絞り、ある分だけ返す
export async function startSession(
  subjectId: number,
  topic: string | null,
  target: Target,
  order: Order,
  count: Count,
): Promise<SolveQuestion[]> {
  const rows = await db
    .select({
      ...solveColumns,
      answerCount: countRows(answers.id),
      // 最後の答えは、Setup の数（setup.ts）と同じ lastAnswer で読む。
      // Setup に出した「間違い」などの数と、ここで絞る問題の数え方を1つの決まりにそろえるため。
      // lastAnswer は問題ごとに1行なので、answers との left join の行は増えない
      lastCorrect: sql<boolean | null>`${lastAnswer.correct}`,
    })
    .from(questions)
    .leftJoin(answers, eq(answers.questionId, questions.id))
    .leftJoin(lastAnswer, eq(lastAnswer.questionId, questions.id))
    .where(
      and(
        eq(questions.subjectId, subjectId),
        eq(questions.flagged, false),
        topic === null ? undefined : eq(questions.topic, topic),
      ),
    )
    .groupBy(questions.id, lastAnswer.correct);

  return pickQuestions(rows, target, order, count).map(toSolveQuestion);
}

// solveColumns で取り出した行を、画面に渡す形にする（retry.ts も使う）。
// 行にほかの列があっても渡さないように、渡す項目だけを並べる
export function toSolveQuestion({
  id,
  questionId,
  topic,
  type,
  text,
  choices,
  correctCount,
}: Pick<
  SolveQuestion,
  "id" | "questionId" | "topic" | "type" | "text" | "choices"
> & { correctCount: number }): SolveQuestion {
  return {
    id,
    questionId,
    topic,
    type,
    text,
    choices,
    textHtml: renderQuestionText(text),
    choicesHtml: choices.map(renderChoice),
    correctBefore: correctCount > 0,
  };
}
