import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Banner } from "@/components/banner";
import { LoadingRows } from "@/components/loading-rows";
import { RetryButton } from "@/components/retry-button";
import { getSetup, type Setup } from "@/server/solve/setup";
import { SetupScreen } from "./main";
import { Study } from "./study";

// 解く準備・解く・結果（docs/design.md の「解く画面の状態」）
export default function SubjectPage({ params }: PageProps<"/subjects/[id]">) {
  return (
    <Suspense fallback={<SetupSkeleton />}>
      <SetupLoader params={params} />
    </Suspense>
  );
}

async function SetupLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // ビルドのときにデータベースを読まず、開くたびに読む
  await connection();
  const subjectId = Number(id);
  if (!Number.isSafeInteger(subjectId) || subjectId <= 0) notFound();

  let setup: Setup | null;
  try {
    setup = await getSetup(subjectId);
  } catch {
    return (
      <SetupScreen>
        <Banner action={<RetryButton />}>科目を読み込めませんでした。</Banner>
      </SetupScreen>
    );
  }
  if (!setup) notFound();

  return <Study subjectId={subjectId} setup={setup} />;
}

// 科目の名前と、Topic の行の形の枠を6つ点滅させる
function SetupSkeleton() {
  return (
    <SetupScreen
      title={
        <span className="block h-9 w-32 animate-pulse rounded-sm bg-scene-text/25 short:h-8" />
      }
    >
      <LoadingRows testId="setup-loading" count={6} />
    </SetupScreen>
  );
}
