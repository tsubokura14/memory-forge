import { beforeEach, describe, expect, test } from "vitest";
import { db } from "@/server/db/client";
import { answers } from "@/server/db/schema";
import { previewImport } from "@/server/import/import";
import { insertQuestions, insertSubjects, resetData } from "@/server/test-data";
import { exportFileName, exportSubject } from "./export";

// 書き出す中身も確かめる問題
const multiple = {
  type: "multiple" as const,
  text: "a1 の問題文\n\n```python\n  print(1)\n```",
  choices: ["A の選択肢", " B の選択肢 "],
  correct: ["A", "B"],
};

beforeEach(resetData);

describe("exportSubject", () => {
  test("Subject の全部の問題を、取り込むファイルと同じ項目だけで、取り込んだ順に書き出す", async () => {
    const [python, other] = await insertSubjects("Python", "AWS SAA");
    const [a] = await insertQuestions([
      {
        subjectId: python,
        questionId: "a1",
        topic: "Generators",
        ...multiple,
      },
      { subjectId: python, questionId: "b2", topic: "Decorators" },
      { subjectId: python, questionId: "c3", topic: "Generators" },
      { subjectId: other, questionId: "z9", topic: "IAM" },
    ]);
    await db.insert(answers).values({ questionId: a, correct: true });

    const exported = await exportSubject(python, false);
    expect(exported?.fileName).toBe("python.json");
    const file = JSON.parse(exported!.content);
    expect(file.subject).toBe("Python");
    expect(file.questions.map((q: { id: string }) => q.id)).toEqual([
      "a1",
      "b2",
      "c3",
    ]);
    expect(file.questions[0]).toEqual({
      id: "a1",
      topic: "Generators",
      type: "multiple",
      text: "a1 の問題文\n\n```python\n  print(1)\n```",
      choices: ["A の選択肢", " B の選択肢 "],
      correct: ["A", "B"],
      explanation: "解説",
    });
  });

  test("書き出したものを取り込み直すと、全部「変わらない」になる", async () => {
    const [python] = await insertSubjects("Python");
    await insertQuestions([
      {
        subjectId: python,
        questionId: "a1",
        topic: "Generators",
        ...multiple,
      },
      { subjectId: python, questionId: "b2", topic: "Decorators" },
    ]);

    const exported = await exportSubject(python, false);
    expect(await previewImport(exported!.content)).toMatchObject({
      ok: true,
      isNewSubject: false,
      counts: { added: 0, replaced: 0, unchanged: 2 },
    });
  });

  test("印の付いた問題だけのときは、Topic をまたいで同じ名前と形で書き出す", async () => {
    const [python, other] = await insertSubjects("Python", "AWS SAA");
    await insertQuestions([
      {
        subjectId: python,
        questionId: "a1",
        topic: "Generators",
        flagged: true,
      },
      { subjectId: python, questionId: "b2", topic: "Decorators" },
      {
        subjectId: python,
        questionId: "c3",
        topic: "Decorators",
        flagged: true,
      },
      { subjectId: other, questionId: "z9", topic: "IAM", flagged: true },
    ]);

    const exported = await exportSubject(python, true);
    expect(exported?.fileName).toBe("python.json");
    const file = JSON.parse(exported!.content);
    expect(file.subject).toBe("Python");
    expect(file.questions.map((q: { id: string }) => q.id)).toEqual([
      "a1",
      "c3",
    ]);
  });

  test("ない Subject は null", async () => {
    expect(await exportSubject(1, false)).toBeNull();
  });
});

describe("exportFileName", () => {
  test("小文字にし、空白と記号を「-」にして、続くものを1つにまとめ、頭と終わりの「-」を除く", () => {
    expect(exportFileName("Python")).toBe("python.json");
    expect(exportFileName("Web API")).toBe("web-api.json");
    expect(exportFileName(" C++ / Rust ")).toBe("c++-rust.json");
  });

  test("名前が空になるときは subject.json", () => {
    expect(exportFileName("???")).toBe("subject.json");
  });
});
