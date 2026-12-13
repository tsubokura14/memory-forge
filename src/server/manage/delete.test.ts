import { beforeEach, describe, expect, test } from "vitest";
import { db } from "@/server/db/client";
import { answers, questions, subjects } from "@/server/db/schema";
import { insertQuestions, insertSubjects, resetData } from "@/server/test-data";
import { deleteQuestion, deleteSubject, deleteTopic } from "./delete";

async function questionIds() {
  const rows = await db
    .select({ id: questions.questionId })
    .from(questions)
    .orderBy(questions.id);
  return rows.map((row) => row.id);
}

async function subjectIds() {
  const rows = await db
    .select({ id: subjects.id })
    .from(subjects)
    .orderBy(subjects.id);
  return rows.map((row) => row.id);
}

async function answerCount() {
  return (await db.select().from(answers)).length;
}

let python: number;
let aws: number;
let linux: number;
let firstPython: number;
let linuxQuestion: number;

// それぞれの問題に、記録を1つ付ける
beforeEach(async () => {
  await resetData();
  [python, aws, linux] = await insertSubjects("Python", "AWS SAA", "Linux");
  const ids = await insertQuestions([
    { subjectId: python, questionId: "p1", topic: "Decorators" },
    { subjectId: python, questionId: "p2", topic: "Decorators" },
    { subjectId: python, questionId: "p3", topic: "Typing" },
    { subjectId: aws, questionId: "a1", topic: "IAM" },
    { subjectId: linux, questionId: "l1", topic: "Shell" },
  ]);
  [firstPython] = ids;
  linuxQuestion = ids[4];
  await db
    .insert(answers)
    .values(ids.map((questionId) => ({ questionId, correct: true })));
});

describe("deleteSubject", () => {
  test("Subject の問題と記録を消し、ほかの Subject は残す", async () => {
    expect(await deleteSubject(python)).toEqual({
      subjectDeleted: true,
      remaining: [aws, linux],
    });
    expect(await subjectIds()).toEqual([aws, linux]);
    expect(await questionIds()).toEqual(["a1", "l1"]);
    expect(await answerCount()).toBe(2);
  });
});

describe("deleteTopic", () => {
  test("Topic の問題と記録を消し、ほかの Topic と Subject は残す", async () => {
    expect(await deleteTopic(python, "Decorators")).toEqual({
      subjectDeleted: false,
    });
    expect(await questionIds()).toEqual(["p3", "a1", "l1"]);
    expect(await answerCount()).toBe(3);
  });

  test("Subject の最後の Topic を消すと、Subject も消える", async () => {
    expect(await deleteTopic(aws, "IAM")).toEqual({
      subjectDeleted: true,
      remaining: [python, linux],
    });
    expect(await subjectIds()).toEqual([python, linux]);
  });
});

describe("deleteQuestion", () => {
  test("1問と記録を消し、ほかの問題は残す", async () => {
    expect(await deleteQuestion(firstPython)).toEqual({
      subjectDeleted: false,
    });
    expect(await questionIds()).toEqual(["p2", "p3", "a1", "l1"]);
    expect(await answerCount()).toBe(4);
  });

  test("Subject の最後の1問を消すと、Subject も消える", async () => {
    expect(await deleteQuestion(linuxQuestion)).toEqual({
      subjectDeleted: true,
      remaining: [python, aws],
    });
    expect(await subjectIds()).toEqual([python, aws]);
  });

  test("もうない問題を消しても、何も変えない", async () => {
    await deleteQuestion(firstPython);
    expect(await deleteQuestion(firstPython)).toEqual({
      subjectDeleted: false,
    });
    expect(await questionIds()).toEqual(["p2", "p3", "a1", "l1"]);
  });
});
