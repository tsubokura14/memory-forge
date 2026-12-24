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

  test("今日までの7日分を古い順に返す。7日より前は入れず、日数が切れていても答えた日は残す", () => {
    expect(
      dayStreak(
        ["2026-01-02", "2025-12-29", "2025-12-27", "2025-12-26"],
        "2026-01-02",
      ).week,
    ).toEqual([true, false, true, false, false, false, true]);
  });

  test("今日まだなら、7日分の右端だけが false", () => {
    expect(
      dayStreak(
        [
          "2026-01-09",
          "2026-01-10",
          "2026-01-11",
          "2026-01-12",
          "2026-01-13",
          "2026-01-14",
        ],
        "2026-01-15",
      ).week,
    ).toEqual([true, true, true, true, true, true, false]);
  });
});

describe("weekLabel", () => {
  test("解いた日を、古い順に、今日から数えた日で並べる", () => {
    expect(weekLabel([true, false, false, false, false, true, true])).toBe(
      "7日間のうち解いた日：6日前、昨日、今日",
    );
  });

  test("解いた日がなければ、ないと書く", () => {
    expect(weekLabel(Array(7).fill(false))).toBe("7日間に解いた日はありません");
  });
});
