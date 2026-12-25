import { Icon } from "@/components/icons";
import { SceneVeil } from "@/components/scene/scene-veil";
import { type DayStreak, weekLabel } from "@/server/streak/day-streak";

// ホームの絵の上の連続日数と、今日までの7日分の炎（右端が今日）
export function DayStreakHero({ streak }: { streak: DayStreak }) {
  return (
    <div className="relative isolate w-fit">
      <SceneVeil />
      <p
        data-testid="streak"
        className="flex min-h-16 w-fit items-center font-bold"
      >
        {streak.today === "none" ? (
          <span className="text-lg">
            <span className="block">今日解くと</span>
            {/* 絵が狭い幅（640px あたり）では、言葉の区切りで折り返す */}
            <span className="inline-block">連続日数が</span>
            <span className="inline-block">始まります</span>
          </span>
        ) : (
          <>
            {/* 4桁の日数は、絵が狭い幅（640〜1024px）では紙にはみ出すので、小さくする */}
            <span
              className={`text-streak ${streak.days >= 1000 ? "sm:max-lg:text-display" : ""}`}
            >
              {formatDays(streak)}
            </span>
            {/* 「今日はまだ」は上に置くが、読み上げでは「12日連続」のあとに読む */}
            <span className="ml-2 flex flex-col-reverse self-end pb-0.5 font-normal whitespace-nowrap">
              <span className="text-base">日連続</span>
              {streak.today === "keep" && (
                <span className="text-xs">今日はまだ</span>
              )}
            </span>
          </>
        )}
      </p>
      <div
        role="img"
        aria-label={weekLabel(streak.week)}
        className="mt-3.5 flex gap-1.5 text-lg leading-none"
      >
        {streak.week.map((answered, i) => (
          <Flame key={i} lit={answered} />
        ))}
      </div>
    </div>
  );
}

// スマホの幅で絵が低くなったときに、左上に残す連続日数。0日のときは残さない。
// 読み上げでは、いつも DayStreakHero のほうを読む
export function DayStreakSmall({ streak }: { streak: DayStreak }) {
  if (streak.today === "none") return null;
  return (
    <p
      aria-hidden
      data-testid="streak-small"
      data-shrink="in"
      className="absolute inset-y-0 left-5.5 flex items-center gap-1.5 text-lg leading-none text-scene-text"
    >
      <Flame lit={streak.today === "done"} />
      <span className="font-bold">{formatDays(streak)}</span>
      <span className="text-sm">日連続</span>
    </p>
  );
}

// 読み込み中。数と炎の形の枠を点滅させる
export function DayStreakSkeleton() {
  return (
    <div data-testid="streak-loading" className="animate-pulse">
      <div className="h-15 w-32 rounded-md bg-scene-text/25" />
      <div className="mt-4 h-5 w-44 rounded-sm bg-scene-text/25" />
    </div>
  );
}

function Flame({ lit }: { lit: boolean }) {
  return (
    <Icon
      name="flame"
      filled={lit}
      className={lit ? "text-scene-flame" : "text-scene-flame-off"}
    />
  );
}

function formatDays({ days }: DayStreak) {
  return days.toLocaleString("ja-JP");
}
