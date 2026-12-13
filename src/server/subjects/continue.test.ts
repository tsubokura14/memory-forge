import { beforeEach, describe, expect, test } from "vitest";
import { db } from "@/server/db/client";
import { answers } from "@/server/db/schema";
import { insertQuestions, insertSubjects, resetData } from "@/server/test-data";
import { getSubjectsAndContinue } from "./continue";

beforeEach(resetData);

describe("getSubjectsAndContinue", () => {
  test("Subject がなければ null", async () => {
    expect((await getSubjectsAndContinue()).next).toBeNull();
  });

  test("答えがなければ、いちばん上（subjects.id がいちばん小さい）の Subject", async () => {
    const [python] = await insertSubjects("Python", "Linux");
    await insertQuestions([
      { subjectId: python, questionId: "a1" },
      { subjectId: python, questionId: "a2" },
    ]);

    expect((await getSubjectsAndContinue()).next).toEqual({
      id: python,
      name: "Python",
      remaining: 2,
    });
  });

  test("いちばん最近答えた Subject を返し、印の付いた問題の答えは数えない", async () => {
    const [python, linux, aws] = await insertSubjects(
      "Python",
      "Linux",
      "AWS SAA",
    );
    const [p1, l1, a1] = await insertQuestions([
      { subjectId: python, questionId: "p1" },
      { subjectId: linux, questionId: "l1" },
      { subjectId: aws, questionId: "a1", flagged: true },
    ]);
    await db.insert(answers).values([
      {
        questionId: p1,
        correct: true,
        answeredAt: new Date("2026-11-10T00:00:00Z"),
      },
      {
        questionId: l1,
        correct: true,
        answeredAt: new Date("2026-11-12T00:00:00Z"),
      },
      {
        questionId: a1,
        correct: true,
        answeredAt: new Date("2026-11-15T00:00:00Z"),
      },
    ]);

    expect((await getSubjectsAndContinue()).next).toMatchObject({
      id: linux,
      name: "Linux",
    });
  });

  test("N は最後に間違えた問題とまだ解いていない問題の数で、印の付いた問題は数えない", async () => {
    const [python] = await insertSubjects("Python");
    const [turnedWrong, turnedCorrect] = await insertQuestions([
      { subjectId: python, questionId: "a1" },
      { subjectId: python, questionId: "a2" },
      { subjectId: python, questionId: "a3" },
      { subjectId: python, questionId: "a4", flagged: true },
    ]);
    await db.insert(answers).values([
      { questionId: turnedWrong, correct: true },
      { questionId: turnedCorrect, correct: false },
      { questionId: turnedWrong, correct: false },
      { questionId: turnedCorrect, correct: true },
    ]);

    expect((await getSubjectsAndContinue()).next).toEqual({
      id: python,
      name: "Python",
      remaining: 2,
    });
  });
});
