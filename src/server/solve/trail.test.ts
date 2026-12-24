import { describe, expect, test } from "vitest";
import { solveTrail, trailPoint, trailStep, type TrailStep } from "./trail";

describe("trailPoint", () => {
  // 左の端 x = 28 / 390、真ん中 x = 195 / 390。y は端で 0.78、真ん中で 0.78 - 0.42
  test("道の端は低く、真ん中がいちばん高い", () => {
    expect(trailPoint(0).x).toBeCloseTo(28 / 390);
    expect(trailPoint(0).y).toBeCloseTo(0.78);
    expect(trailPoint(0.5).x).toBeCloseTo(0.5);
    expect(trailPoint(0.5).y).toBeCloseTo(0.36);
    expect(trailPoint(1).x).toBeCloseTo(362 / 390);
    expect(trailPoint(1).y).toBeCloseTo(0.78);
  });
});

describe("trailStep", () => {
  test("答えた問題は正解・不正解、答えずに進んだ問題は飛ばした", () => {
    expect(trailStep({ correct: true })).toBe("correct");
    expect(trailStep({ correct: false })).toBe("incorrect");
    expect(trailStep(null)).toBe("skipped");
  });
});

describe("solveTrail", () => {
  test("前の問題までのしるしと、今の問題の月を、問題の数で等分した位置に置く", () => {
    expect(solveTrail(["correct", "incorrect"], 4)).toEqual({
      marks: [
        { index: 0, kind: "correct", ...trailPoint(0.125) },
        { index: 1, kind: "incorrect", ...trailPoint(0.375) },
      ],
      moon: trailPoint(0.625),
    });
  });

  test("飛ばした問題はしるしを出さず、その場所を空ける", () => {
    expect(solveTrail(["correct", "skipped", "incorrect"], 4)).toEqual({
      marks: [
        { index: 0, kind: "correct", ...trailPoint(0.125) },
        { index: 2, kind: "incorrect", ...trailPoint(0.625) },
      ],
      moon: trailPoint(0.875),
    });
  });

  test("12問まではしるしを出し、13問からは月だけを出す", () => {
    const steps: TrailStep[] = ["correct", "incorrect"];
    expect(solveTrail(steps, 12).marks).toHaveLength(2);
    expect(solveTrail(steps, 13)).toEqual({
      marks: [],
      moon: trailPoint(2.5 / 13),
    });
  });
});
