import { describe, expect, test } from "vitest";
import { dayStreak, tokyoDate, weekLabel } from "./day-streak";

describe("tokyoDate", () => {
  test("日本時間の 23:59:59 はその日、0:00:00 は次の日", () => {
    expect(tokyoDate(new Date("2026-01-15T23:59:59+09:00"))).toBe("2026-01-15");
    expect(tokyoDate(new Date("2026-01-16T00:00:00+09:00"))).toBe("2026-01-16");
  });
});

describe("dayStreak", () => {
  test("今日答えていれば、今日を含めて数え、done", () => {
    expect(
      dayStreak(
        ["2026-01-12", "2026-01-13", "2026-01-14", "2026-01-15"],
        "2026-01-15",
      ),
    ).toMatchObject({
      days: 4,
      today: "done",
    });
  });

  test("今日まだで昨日答えていれば、昨日までの日数で keep", () => {
    expect(
      dayStreak(["2026-01-12", "2026-01-13", "2026-01-14"], "2026-01-15"),
    ).toMatchObject({
      days: 3,
      today: "keep",
    });
  });

  test("今日も昨日もなければ0で none", () => {
    expect(dayStreak(["2026-01-13"], "2026-01-15")).toMatchObject({
      days: 0,
      today: "none",
    });
  });

  test("途中で切れていれば、切れた日の後から数える", () => {
    expect(
      dayStreak(
        ["2026-01-10", "2026-01-12", "2026-01-13", "2026-01-14", "2026-01-15"],
        "2026-01-15",
      ).days,
    ).toBe(4);
  });

  test("週・月・年をまたいで続けて数える。並びは問わない", () => {
    expect(
      dayStreak(
        ["2026-01-01", "2025-12-31", "2026-01-02", "2025-12-30"],
        "2026-01-02",
      ).days,
    ).toBe(4);
  });

  test("今日のある週の、日曜から土曜までを返す。年をまたいでも、日数が切れていても、答えた日は残す", () => {
    // 2026-01-02 は金曜。前の週の土曜（2025-12-27）は入れない
    expect(
      dayStreak(
        ["2026-01-02", "2025-12-30", "2025-12-28", "2025-12-27"],
        "2026-01-02",
      ).week,
    ).toEqual([true, false, true, false, false, true, false]);
  });

  test("土曜は右端が今日で、次の日曜には新しい週になり、左端が今日になる", () => {
    const answered = ["2026-01-16", "2026-01-17", "2026-01-18"];
    expect(dayStreak(answered, "2026-01-17").week).toEqual([
      false,
      false,
      false,
      false,
      false,
      true,
      true,
    ]);
    expect(dayStreak(answered, "2026-01-18")).toEqual({
      days: 3,
      today: "done",
      week: [true, false, false, false, false, false, false],
    });
  });
});

describe("weekLabel", () => {
  test("解いた日を、日曜から順に、曜日で並べる", () => {
    expect(weekLabel([true, false, false, false, false, true, true])).toBe(
      "今週解いた日：日曜日、金曜日、土曜日",
    );
  });

  test("解いた日がなければ、ないと書く", () => {
    expect(weekLabel(Array(7).fill(false))).toBe("今週解いた日はありません");
  });
});
