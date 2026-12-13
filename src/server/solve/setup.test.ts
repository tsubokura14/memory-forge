import { beforeEach, describe, expect, test } from "vitest";
import { db } from "@/server/db/client";
import { answers } from "@/server/db/schema";
import { insertQuestions, insertSubjects, resetData } from "@/server/test-data";
import { getSetup } from "./setup";

beforeEach(resetData);

describe("getSetup", () => {
  test("Topic を、その問題が最初に出てくる順に並べ、問題の数・解いた問題の数・最後の答えが正解の問題の数を数える", async () => {
    const [python, other] = await insertSubjects("Python", "AWS SAA");
    const [a, , c] = await insertQuestions([
      { subjectId: python, questionId: "a1", topic: "Generators" },
      { subjectId: python, questionId: "b2", topic: "Decorators" },
      { subjectId: python, questionId: "c3", topic: "Generators" },
      { subjectId: other, questionId: "z9", topic: "Decorators" },
    ]);
    // 同じ問題を2回答えても、解いた問題は1つ。最後の答えが正解なら correct に数える
    await db.insert(answers).values([
      { questionId: a, correct: false },
      { questionId: a, correct: true },
      { questionId: c, correct: false },
    ]);

    expect(await getSetup(python)).toEqual({
      name: "Python",
      topics: [
        { name: "Generators", total: 2, answered: 2, correct: 1, flagged: 0 },
        { name: "Decorators", total: 1, answered: 0, correct: 0, flagged: 0 },
      ],
    });
  });

  test("印の付いた問題は、問題の数・解いた問題の数・正解の問題の数に入れず、印の数に数える。全部に印の Topic は0になる", async () => {
    const [python] = await insertSubjects("Python");
    const [a, b, , d] = await insertQuestions([
      { subjectId: python, questionId: "a1", topic: "Typing", flagged: true },
      { subjectId: python, questionId: "b2", topic: "Typing" },
      { subjectId: python, questionId: "c3", topic: "Typing", flagged: true },
      {
        subjectId: python,
        questionId: "d4",
        topic: "Decorators",
        flagged: true,
      },
    ]);
    await db.insert(answers).values([
      { questionId: a, correct: true },
      { questionId: b, correct: false },
      { questionId: d, correct: true },
    ]);

    expect(await getSetup(python)).toEqual({
      name: "Python",
      topics: [
        { name: "Typing", total: 1, answered: 1, correct: 0, flagged: 2 },
        { name: "Decorators", total: 0, answered: 0, correct: 0, flagged: 1 },
      ],
    });
  });

  test("ない Subject は null", async () => {
    expect(await getSetup(1)).toBeNull();
  });
});
