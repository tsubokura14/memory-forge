import { and, desc, eq } from "drizzle-orm";
import { db } from "@/server/db/client";
import { answers, questions } from "@/server/db/schema";
import { listSubjects, type SubjectRow } from "@/server/subjects/subjects";

export type ContinueSubject = { id: number; name: string; remaining: number };

// Home に出す Subject の一覧（listSubjects）と、「続きから」の Subject。
// next は「続きから」の Subject と、その Subject の「最後に間違えた問題 + まだ解いていない問題」の数。
// いちばん最近答えた Subject を選ぶ。印の付いた問題の答えは数えない（印の付いた問題は出題しないので、続きにならないため）。
// 答えがなければ一覧のいちばん上（subjects.id がいちばん小さい）。Subject がなければ null。
// 数は一覧の集計から出す（同じ集計を2回しないように、一覧と一緒に返す）
export async function getSubjectsAndContinue(): Promise<{
  subjects: SubjectRow[];
  next: ContinueSubject | null;
}> {
  const [rows, [latest]] = await Promise.all([
    listSubjects(),
    db
      .select({ subjectId: questions.subjectId })
      .from(answers)
      .innerJoin(
        questions,
        and(eq(questions.id, answers.questionId), eq(questions.flagged, false)),
      )
      .orderBy(desc(answers.answeredAt), desc(answers.id))
      .limit(1),
  ]);
  if (rows.length === 0) return { subjects: rows, next: null };

  const row = rows.find((r) => r.id === latest?.subjectId) ?? rows[0];
  return {
    subjects: rows,
    next: { id: row.id, name: row.name, remaining: row.total - row.correct },
  };
}
