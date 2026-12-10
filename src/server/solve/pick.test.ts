import { describe, expect, test } from "vitest";
import { pickQuestions, startNotice, topicStats } from "./pick";

function candidate(
  id: number,
  correctCount = 0,
  answerCount = 0,
  lastCorrect: boolean | null = answerCount === 0 ? null : correctCount > 0,
) {
  return { id, correctCount, answerCount, lastCorrect };
}

const ids = (picked: { id: number }[]) => picked.map((q) => q.id);

describe("pickQuestions", () => {
  test("in order：取り込んだ順（id の順）に並べる", () => {
    const picked = pickQuestions(
      [candidate(3), candidate(1), candidate(2)],
      "all",
      "in-order",
      "all",
    );
    expect(ids(picked)).toEqual([1, 2, 3]);
  });

  test("random：全部を混ぜる", () => {
    const candidates = [candidate(1), candidate(2), candidate(3)];
    const picked = pickQuestions(candidates, "all", "random", "all", () => 0);
    expect(ids(picked)).not.toEqual([1, 2, 3]);
    expect(ids(picked).toSorted()).toEqual([1, 2, 3]);
  });

  test("lowest accuracy：一度も解いていない問題を除き、正答率の低い順に並べる", () => {
    const picked = pickQuestions(
      [
        candidate(1, 1, 2),
        candidate(2),
        candidate(3, 0, 1),
        candidate(4, 3, 3),
      ],
      "all",
      "lowest-accuracy",
      "all",
    );
    expect(ids(picked)).toEqual([3, 1, 4]);
  });

  test("lowest accuracy：同じ正答率の問題は、その中で混ぜる", () => {
    const candidates = [candidate(1, 1, 2), candidate(2, 2, 4), candidate(3)];
    const orders = [0, 0.99].map((r) =>
      ids(pickQuestions(candidates, "all", "lowest-accuracy", "all", () => r)),
    );
    expect(orders).toContainEqual([1, 2]);
    expect(orders).toContainEqual([2, 1]);
  });

  test("選んだ問題数で切る。出せる数より多いときは、ある分だけ", () => {
    const candidates = [1, 2, 3, 4, 5, 6].map((id) => candidate(id));
    expect(ids(pickQuestions(candidates, "all", "in-order", 5))).toEqual([
      1, 2, 3, 4, 5,
    ]);
    expect(ids(pickQuestions(candidates, "all", "in-order", 10))).toHaveLength(
      6,
    );
  });

  describe("対象で絞る", () => {
    // 1：未出題、2：最後が正解、3：最後が不正解（前に正解あり）、4：最後が不正解
    const candidates = [
      candidate(1),
      candidate(2, 1, 2, true),
      candidate(3, 1, 2, false),
      candidate(4, 0, 1, false),
    ];

    test("all は全部", () => {
      expect(ids(pickQuestions(candidates, "all", "in-order", "all"))).toEqual([
        1, 2, 3, 4,
      ]);
    });

    test("unanswered は一度も答えていない問題だけ", () => {
      expect(
        ids(pickQuestions(candidates, "unanswered", "in-order", "all")),
      ).toEqual([1]);
    });

    test("answered は一度以上答えた問題だけ", () => {
      expect(
        ids(pickQuestions(candidates, "answered", "in-order", "all")),
      ).toEqual([2, 3, 4]);
    });

    test("wrong は最後の答えが不正解の問題だけ（前に正解があっても入る）", () => {
      expect(
        ids(pickQuestions(candidates, "wrong", "in-order", "all")),
      ).toEqual([3, 4]);
    });

    test("絞ったあとに並べて、数で切る", () => {
      // 3 は 1/2、4 は 0/1 なので 4 が先。2 は wrong で外れる
      expect(
        ids(pickQuestions(candidates, "wrong", "lowest-accuracy", 5)),
      ).toEqual([4, 3]);
      // 奇数は未出題、偶数は最後が不正解。間違いの6問から5問
      const many = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((id) =>
        id % 2 === 0 ? candidate(id, 0, 1, false) : candidate(id),
      );
      expect(ids(pickQuestions(many, "wrong", "in-order", 5))).toEqual([
        2, 4, 6, 8, 10,
      ]);
    });
  });
});

describe("startNotice", () => {
  test("出せる数が選んだ問題数と同じなら、その数で案内なし", () => {
    expect(
      startNotice(
        { total: 10, answered: 0, correct: 0, flagged: 0 },
        "all",
        "in-order",
        10,
      ),
    ).toEqual({
      count: 10,
      notice: "none",
    });
  });

  test("出せる数が選んだ問題数より1つ少ないと、ある分の数で few", () => {
    expect(
      startNotice(
        { total: 9, answered: 0, correct: 0, flagged: 0 },
        "all",
        "random",
        10,
      ),
    ).toEqual({
      count: 9,
      notice: "few",
    });
  });

  test("all は、出せる数の全部で案内なし", () => {
    expect(
      startNotice(
        { total: 8, answered: 0, correct: 0, flagged: 0 },
        "all",
        "in-order",
        "all",
      ),
    ).toEqual({
      count: 8,
      notice: "none",
    });
  });

  test("lowest accuracy は、解いた問題の数で数える", () => {
    expect(
      startNotice(
        { total: 12, answered: 3, correct: 0, flagged: 0 },
        "all",
        "lowest-accuracy",
        5,
      ),
    ).toEqual({ count: 3, notice: "few" });
  });

  test("lowest accuracy で解いた問題がないと unanswered", () => {
    expect(
      startNotice(
        { total: 12, answered: 0, correct: 0, flagged: 0 },
        "all",
        "lowest-accuracy",
        "all",
      ),
    ).toEqual({ count: 0, notice: "unanswered" });
  });

  test("選んだ問題が全部印付きなら、どの順番でも flagged", () => {
    expect(
      startNotice(
        { total: 0, answered: 0, correct: 0, flagged: 8 },
        "all",
        "in-order",
        10,
      ),
    ).toEqual({ count: 0, notice: "flagged" });
    expect(
      startNotice(
        { total: 0, answered: 0, correct: 0, flagged: 8 },
        "all",
        "lowest-accuracy",
        10,
      ),
    ).toEqual({ count: 0, notice: "flagged" });
  });

  test("lowest accuracy で、印のない問題があって解いた問題がないだけなら unanswered", () => {
    expect(
      startNotice(
        { total: 5, answered: 0, correct: 0, flagged: 3 },
        "all",
        "lowest-accuracy",
        10,
      ),
    ).toEqual({ count: 0, notice: "unanswered" });
  });

  describe("対象で絞ったあとの数", () => {
    // 印のない12問のうち、解いた5問、最後が正解の2問（最後が不正解は3問、未出題は7問）
    const stats = { total: 12, answered: 5, correct: 2, flagged: 0 };

    test.each([
      ["unanswered", "in-order", 7],
      ["answered", "in-order", 5],
      ["wrong", "in-order", 3],
      ["answered", "lowest-accuracy", 5],
      ["wrong", "lowest-accuracy", 3],
    ] as const)("%s × %s は %i 問", (target, order, expected) => {
      expect(startNotice(stats, target, order, "all")).toEqual({
        count: expected,
        notice: "none",
      });
    });

    test("絞ったあとの数が選んだ数より少ないと few", () => {
      expect(startNotice(stats, "wrong", "random", 10)).toEqual({
        count: 3,
        notice: "few",
      });
    });
  });

  describe("0問のときの案内", () => {
    test("unanswered × lowest accuracy は、未出題があっても unanswered-lowest", () => {
      expect(
        startNotice(
          { total: 12, answered: 5, correct: 2, flagged: 0 },
          "unanswered",
          "lowest-accuracy",
          10,
        ),
      ).toEqual({ count: 0, notice: "unanswered-lowest" });
    });

    test("unanswered で解いていない問題がないと no-unanswered", () => {
      expect(
        startNotice(
          { total: 4, answered: 4, correct: 1, flagged: 0 },
          "unanswered",
          "in-order",
          10,
        ),
      ).toEqual({ count: 0, notice: "no-unanswered" });
    });

    test("answered で解いた問題がないと、苦手な順でも no-answered", () => {
      const stats = { total: 4, answered: 0, correct: 0, flagged: 0 };
      expect(startNotice(stats, "answered", "in-order", 10)).toEqual({
        count: 0,
        notice: "no-answered",
      });
      expect(startNotice(stats, "answered", "lowest-accuracy", 10)).toEqual({
        count: 0,
        notice: "no-answered",
      });
    });

    test("wrong で最後に間違えた問題がないと、苦手な順でも no-wrong", () => {
      const stats = { total: 4, answered: 2, correct: 2, flagged: 0 };
      expect(startNotice(stats, "wrong", "random", 10)).toEqual({
        count: 0,
        notice: "no-wrong",
      });
      expect(startNotice(stats, "wrong", "lowest-accuracy", 10)).toEqual({
        count: 0,
        notice: "no-wrong",
      });
    });

    test("全部に印なら、どの対象でも flagged がいちばん先", () => {
      const stats = { total: 0, answered: 0, correct: 0, flagged: 8 };
      for (const target of ["unanswered", "answered", "wrong"] as const) {
        expect(startNotice(stats, target, "lowest-accuracy", 10)).toEqual({
          count: 0,
          notice: "flagged",
        });
      }
    });

    test("unanswered × lowest accuracy は、解いていない問題がなくても unanswered-lowest が先", () => {
      expect(
        startNotice(
          { total: 4, answered: 4, correct: 1, flagged: 0 },
          "unanswered",
          "lowest-accuracy",
          10,
        ),
      ).toEqual({ count: 0, notice: "unanswered-lowest" });
    });
  });
});

describe("topicStats", () => {
  const topics = [
    { name: "Decorators", total: 12, answered: 3, correct: 2, flagged: 1 },
    { name: "Typing", total: 8, answered: 0, correct: 0, flagged: 2 },
  ];

  test("Topic を選ぶと、その Topic の数", () => {
    expect(topicStats(topics, "Typing")).toEqual({
      total: 8,
      answered: 0,
      correct: 0,
      flagged: 2,
    });
  });

  test("All（null）は、全部の Topic の数を足す", () => {
    expect(topicStats(topics, null)).toEqual({
      total: 20,
      answered: 3,
      correct: 2,
      flagged: 3,
    });
  });
});
