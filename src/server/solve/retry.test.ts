import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, test } from "vitest";
import { db } from "@/server/db/client";
import { answers, questions } from "@/server/db/schema";
import { renderChoice, renderQuestionText } from "@/server/questions/render";
import { insertQuestions, insertSubjects, resetData } from "@/server/test-data";
import { retryQuestions } from "./retry";

let ids: number[];

beforeEach(async () => {
  await resetData();
  const [subjectId] = await insertSubjects("Python");
  ids = await insertQuestions([
    { subjectId, questionId: "q1" },
    { subjectId, questionId: "q2" },
    { subjectId, questionId: "q3", text: "問題3", choices: ["a", "b"] },
    { subjectId, questionId: "q4", flagged: true },
  ]);
});

describe("retryQuestions", () => {
  test("渡した順のまま、解く画面の形で返す", async () => {
    const result = await retryQuestions([ids[2], ids[0]]);
    expect(result).toEqual([
      {
        id: ids[2],
        questionId: "q3",
        topic: "Decorators",
        type: "single",
        text: "問題3",
        choices: ["a", "b"],
        textHtml: renderQuestionText("問題3"),
        choicesHtml: [renderChoice("a"), renderChoice("b")],
        correctBefore: false,
      },
      expect.objectContaining({ id: ids[0], questionId: "q1" }),
    ]);
  });

  test("印の付いた問題と消えた問題は除く", async () => {
    await db.delete(questions).where(eq(questions.id, ids[1]));
    const result = await retryQuestions([ids[3], ids[1], ids[0]]);
    expect(result.map((q) => q.id)).toEqual([ids[0]]);
  });

  test("correctBefore は、その時点の記録に正解があるか", async () => {
    await db.insert(answers).values([
      { questionId: ids[0], correct: false },
      { questionId: ids[0], correct: true },
      { questionId: ids[1], correct: false },
    ]);
    const result = await retryQuestions([ids[0], ids[1]]);
    expect(result.map((q) => q.correctBefore)).toEqual([true, false]);
  });

  test("空なら空を返す", async () => {
    expect(await retryQuestions([])).toEqual([]);
  });
});
