import { describe, expect, test } from "vitest";
import { solveTrail, trailStep, type TrailStep } from "./trail";

describe("trailStep", () => {
  test("答えた問題は正解・不正解、答えずに進んだ問題は飛ばした", () => {
    expect(trailStep({ correct: true })).toBe("correct");
    expect(trailStep({ correct: false })).toBe("incorrect");
    expect(trailStep(null)).toBe("skipped");
  });
});

describe("solveTrail", () => {
  test("前の問題までのしるしと、今いる場所を、問題の数で等分した位置に置く", () => {
    expect(solveTrail(["correct", "incorrect"], 4)).toEqual({
      marks: [
        { index: 0, kind: "correct", t: 0.125 },
        { index: 1, kind: "incorrect", t: 0.375 },
      ],
      here: 0.625,
      total: 4,
    });
  });

  test("飛ばした問題はしるしを出さず、その場所を空ける", () => {
    expect(solveTrail(["correct", "skipped", "incorrect"], 4)).toEqual({
      marks: [
        { index: 0, kind: "correct", t: 0.125 },
        { index: 2, kind: "incorrect", t: 0.625 },
      ],
      here: 0.875,
      total: 4,
    });
  });

  test("12問まではしるしを出し、13問からは今いる場所だけを出す", () => {
    const steps: TrailStep[] = ["correct", "incorrect"];
    expect(solveTrail(steps, 12).marks).toHaveLength(2);
    expect(solveTrail(steps, 13)).toEqual({
      marks: [],
      here: 2.5 / 13,
      total: 13,
    });
  });
});
