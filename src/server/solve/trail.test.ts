import { describe, expect, test } from "vitest";
import { lanternSlots, solveTrail, trailStep, type TrailStep } from "./trail";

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

describe("lanternSlots", () => {
  // 終えた問題がすべて正解で、answered 問を終えたところ
  const slotsAt = (answered: number, total: number) =>
    lanternSlots(solveTrail(Array(answered).fill("correct"), total));
  const kindsAt = (answered: number, total: number) =>
    slotsAt(answered, total).map(({ kind }) => kind);

  test("12問までは、終えた問題を正解・不正解で分け、飛ばした問題の場所を空け、まだの問題を並べる", () => {
    const steps: TrailStep[] = ["correct", "incorrect", "skipped"];
    const slots = lanternSlots(solveTrail(steps, 12));
    expect(slots.slice(0, 3)).toEqual([
      { t: 0.5 / 12, kind: "lit" },
      { t: 1.5 / 12, kind: "unlit" },
      // 3問目（飛ばした）と4問目（今いる場所）の次
      { t: 4.5 / 12, kind: "ahead" },
    ]);
    expect(slots).toHaveLength(10);
  });

  test("12問の始めはまだの問題だけ、最後は終えた問題だけ", () => {
    expect(kindsAt(0, 12)).toEqual(Array(11).fill("ahead"));
    expect(kindsAt(11, 12)).toEqual(Array(11).fill("lit"));
  });

  test("13問からは、10個の場所のうち、今いる場所より前を灯す", () => {
    // 7問目は真ん中（0.5）で、どの場所とも重ならない
    expect(slotsAt(6, 13)).toEqual(
      [0.05, 0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85, 0.95].map((t) => ({
        t: expect.closeTo(t),
        kind: t < 0.5 ? "lit" : "ahead",
      })),
    );
  });

  test("13問からは、今いる場所に重なる場所を出さない", () => {
    expect(kindsAt(0, 13)).toEqual(Array(9).fill("ahead"));
    expect(kindsAt(12, 13)).toEqual(Array(9).fill("lit"));
  });
});
