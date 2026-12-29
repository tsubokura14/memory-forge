// 連続日数の計算。データベースを使わない

// 日の区切りは日本時間の0時（使う人が日本にいる前提。連続日数だけの決まり）。answered-days.ts もこれを使う
export const STREAK_TIME_ZONE = "Asia/Tokyo";

export type DayStreak = {
  days: number;
  // done：今日答えた、keep：今日まだで日数が1以上、none：日数が0
  today: "done" | "keep" | "none";
  // 今日のある週の、日曜から土曜までの7日に答えたか。まだ来ていない日は false
  week: boolean[];
};

// その時刻の日本時間の日付（"YYYY-MM-DD"）。en-CA の書式が YYYY-MM-DD になる
export function tokyoDate(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: STREAK_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

// 日付は "YYYY-MM-DD" の文字列のまま比べ、ずらすときだけ UTC の Date にする（実行する場所の時間帯に左右されないため）
function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// 日付の曜日。0 が日曜
function weekday(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

export function dayStreak(answeredDays: string[], today: string): DayStreak {
  const answered = new Set(answeredDays);
  const doneToday = answered.has(today);

  let days = 0;
  let day = doneToday ? today : addDays(today, -1);
  while (answered.has(day)) {
    days += 1;
    day = addDays(day, -1);
  }

  const sunday = addDays(today, -weekday(today));

  return {
    days,
    today: doneToday ? "done" : days > 0 ? "keep" : "none",
    week: Array.from({ length: 7 }, (_, i) => answered.has(addDays(sunday, i))),
  };
}

// 今週の7日分（DayStreak の week）の読み上げの名前。絵の上の炎は見た目だけなので、解いた日を文字で並べる
export function weekLabel(week: boolean[]): string {
  const days = week.flatMap((answered, i) =>
    answered ? [`${"日月火水木金土"[i]}曜日`] : [],
  );
  return days.length === 0
    ? "今週解いた日はありません"
    : `今週解いた日：${days.join("、")}`;
}
