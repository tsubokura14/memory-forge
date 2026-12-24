import Link from "next/link";
import { connection } from "next/server";
import { cache, Suspense } from "react";
import { Banner } from "@/components/banner";
import { buttonClass } from "@/components/button";
import {
  DayStreakHero,
  DayStreakSkeleton,
  DayStreakSmall,
} from "@/components/day-streak";
import { EmptyState } from "@/components/empty-state";
import { MasteryLine } from "@/components/mastery";
import { RetryButton } from "@/components/retry-button";
import { RootMark } from "@/components/root-mark";
import { SceneLayout } from "@/components/scene/scene-layout";
import { SceneNav } from "@/components/scene/scene-nav";
import { now } from "@/server/clock";
import { mastery } from "@/server/mastery/mastery";
import type { DayStreak } from "@/server/streak/day-streak";
import { getDayStreak } from "@/server/streak/streak";
import { listSubjects, type SubjectRow } from "@/server/subjects/subjects";
import { signOutAction } from "./actions";

// 絵の側（連続日数）と紙の側（科目）で同じ読み込みを使うので、1回開くごとに分け合う
const loadSubjects = cache(listSubjects);
// 開いたときにサーバーで1回だけ組み立てる。開いたまま日付が変わっても変えない
const loadDayStreak = cache(() => getDayStreak(now()));

// ホーム。絵の上に連続日数、紙に科目のカード
export default function Home() {
  return (
    <SceneLayout
      scene="home"
      header={
        <>
          <div className="sticky top-0 z-20">
            <SceneNav signOutAction={signOutAction} />
            <Suspense fallback={null}>
              <SmallDayStreak />
            </Suspense>
          </div>
          <div
            data-shrink="out"
            className="relative px-5.5 pt-2 text-scene-text sm:pr-9 sm:pl-6.5"
          >
            <Suspense fallback={null}>
              <DayStreakIfSubjects />
            </Suspense>
          </div>
        </>
      }
    >
      <RootMark name="data-pull-refresh" />
      <div className="flex flex-col gap-3 pt-5.25 pb-12 sm:pt-9">
        <h1 className="text-base font-bold sm:text-lg">科目</h1>
        <Suspense fallback={<SubjectsSkeleton />}>
          <Subjects />
        </Suspense>
      </div>
    </SceneLayout>
  );
}

// 科目が0件のとき、科目を読み込んでいる間・読み込めなかったときは、連続日数を出さない
async function hasSubjects() {
  // ビルドのときにデータベースを読まず、開くたびに読む
  await connection();
  try {
    return (await loadSubjects()).length > 0;
  } catch {
    return false;
  }
}

// 科目が1つ以上あるとわかってから、連続日数の読み込み中の枠を出す
async function DayStreakIfSubjects() {
  if (!(await hasSubjects())) return null;
  return (
    <Suspense fallback={<DayStreakSkeleton />}>
      <DayStreakSection />
    </Suspense>
  );
}

async function DayStreakSection() {
  await connection();
  let streak: DayStreak;
  try {
    streak = await loadDayStreak();
  } catch {
    return <p className="pt-1 text-sm">連続日数を読み込めませんでした</p>;
  }
  return <DayStreakHero streak={streak} />;
}

async function SmallDayStreak() {
  if (!(await hasSubjects())) return null;
  let streak: DayStreak;
  try {
    streak = await loadDayStreak();
  } catch {
    // 読み込めなかったことは DayStreakSection が出す
    return null;
  }
  return <DayStreakSmall streak={streak} />;
}

async function Subjects() {
  await connection();
  let subjects: SubjectRow[];
  try {
    subjects = await loadSubjects();
  } catch {
    return (
      <Banner action={<RetryButton />}>科目を読み込めませんでした。</Banner>
    );
  }

  if (subjects.length === 0) {
    return (
      <EmptyState
        title={<span className="font-bold">まだ科目がありません</span>}
        description="問題のファイルを取り込むと、ここに科目が並びます。"
      >
        <Link
          href="/manage/import"
          className={`mt-4 ${buttonClass("primary", "wide")}`}
        >
          取り込む
        </Link>
      </EmptyState>
    );
  }

  return (
    <ul aria-label="科目" className={GRID}>
      {subjects.map((subject) => (
        <li key={subject.id}>
          <SubjectCard subject={subject} />
        </li>
      ))}
    </ul>
  );
}

// 640〜1024px では、絵のぶん紙が狭いので2列のままにする
const GRID = "grid grid-cols-2 gap-3 lg:grid-cols-3";

function SubjectCard({ subject }: { subject: SubjectRow }) {
  const m = mastery(subject);
  return (
    <Link
      href={`/subjects/${subject.id}`}
      className="flex h-full min-h-24 flex-col justify-between gap-4 rounded-md bg-surface p-4 text-sm hover:bg-accent-soft"
    >
      <span className="font-bold break-words">{subject.name}</span>
      <span className="flex items-center gap-3">
        <span
          role="img"
          aria-label={`正解 ${m.correct}、不正解 ${m.wrong}、まだ ${m.new}`}
          className="min-w-0 flex-1"
        >
          <MasteryLine mastery={m} />
        </span>
        <span className="tabular-nums">
          {m.accuracy === null ? "—" : `${m.accuracy}%`}
        </span>
      </span>
    </Link>
  );
}

// 科目のカードと同じ形の枠を4つ点滅させる
function SubjectsSkeleton() {
  return (
    <div data-testid="subjects-loading" className={`animate-pulse ${GRID}`}>
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="h-24 rounded-md bg-surface" />
      ))}
    </div>
  );
}
