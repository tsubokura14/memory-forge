import { sql } from "drizzle-orm";
import { db } from "./db/client";
import { deletedAnswers, questions, subjects } from "./db/schema";

// データベースを使うテストの準備。手元のテスト用のデータベースは遠く、往復の回数がそのまま時間になるので、まとめて1回で入れる

// 科目・問題・記録をすべて空にする
export async function resetData() {
  // questions と answers は subjects を消すと一緒に消える
  await db.execute(
    sql`with deleted as (delete from ${deletedAnswers}) delete from ${subjects}`,
  );
}

// 科目を入れ、id を渡した順に返す
export async function insertSubjects(...names: string[]): Promise<number[]> {
  const rows = await db
    .insert(subjects)
    .values(names.map((name) => ({ name })))
    .returning({ id: subjects.id });
  return rows.map((row) => row.id);
}

type QuestionValues = typeof questions.$inferInsert;

// 問題を渡した順に入れ、id を同じ順に返す。書かなかった項目は、決まった中身にする
export async function insertQuestions(
  items: (Pick<QuestionValues, "subjectId" | "questionId"> &
    Partial<QuestionValues>)[],
): Promise<number[]> {
  const rows = await db
    .insert(questions)
    .values(
      items.map((item) => ({
        topic: "Decorators",
        type: "single" as const,
        text: `${item.questionId} の問題文`,
        choices: ["A の選択肢", "B の選択肢"],
        correct: ["A"],
        explanation: "解説",
        ...item,
      })),
    )
    .returning({ id: questions.id });
  return rows.map((row) => row.id);
}
