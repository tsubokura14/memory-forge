import { beforeEach, describe, expect, test } from "vitest";
import { db } from "@/server/db/client";
import { answers } from "@/server/db/schema";
import { insertQuestions, insertSubjects, resetData } from "@/server/test-data";
import { listSubjects } from "./subjects";

beforeEach(resetData);

describe("listSubjects", () => {
  test("Subject を取り込んだ順に返す", async () => {
    const ids = await insertSubjects("Python", "AWS SAA", "Linux");

    expect(await listSubjects()).toEqual([
      { id: ids[0], name: "Python", total: 0, answered: 0, correct: 0 },
      { id: ids[1], name: "AWS SAA", total: 0, answered: 0, correct: 0 },
      { id: ids[2], name: "Linux", total: 0, answered: 0, correct: 0 },
    ]);
  });

  test("問題ごとに最後の答えで数え、印の付いた問題は数えない", async () => {
    const [python] = await insertSubjects("Python");
    const [turnedWrong, turnedCorrect, , flagged] = await insertQuestions([
      { subjectId: python, questionId: "a1" },
      { subjectId: python, questionId: "a2" },
      { subjectId: python, questionId: "a3" },
      { subjectId: python, questionId: "a4", flagged: true },
    ]);
    await db.insert(answers).values([
      { questionId: turnedWrong, correct: true },
      { questionId: turnedCorrect, correct: false },
      { questionId: flagged, correct: true },
      { questionId: turnedWrong, correct: false },
      { questionId: turnedCorrect, correct: true },
    ]);

    expect(await listSubjects()).toEqual([
      { id: python, name: "Python", total: 3, answered: 2, correct: 1 },
    ]);
  });
});
