import { cookies } from "next/headers";
import { Suspense } from "react";
import { Banner } from "@/components/banner";
import { EmptyState } from "@/components/empty-state";
import { RetryButton } from "@/components/retry-button";
import { getManage, type Manage } from "@/server/manage/list";
import { parseSaved } from "@/server/manage/selection";
import { SmallScene } from "../small-scene";
import { MANAGE_COOKIE } from "./cookie";
import { ManageHeader } from "./manage-header";
import { ManageView, QuestionsSkeleton } from "./manage-view";

// Manage。上に説明・import と export、その下に絞り込みと問題の一覧
export default function ManagePage() {
  return (
    <SmallScene title="問題の管理" back={{ href: "/", label: "ホームへ戻る" }}>
      <div className="flex flex-col gap-6">
        <Suspense
          fallback={
            <>
              <ManageHeader />
              <QuestionsSkeleton />
            </>
          }
        >
          <Questions />
        </Suspense>
      </div>
    </SmallScene>
  );
}

async function Questions() {
  // cookie を読むので、ビルドのときにデータベースを読まず、開くたびに読む
  const saved = parseSaved((await cookies()).get(MANAGE_COOKIE)?.value);
  let manage: Manage;
  try {
    manage = await getManage(saved);
  } catch {
    return (
      <>
        <ManageHeader />
        <Banner action={<RetryButton />}>問題を読み込めませんでした。</Banner>
      </>
    );
  }

  if (!manage.selected) {
    return (
      <>
        <ManageHeader />
        <EmptyState
          title="まだ科目がありません。"
          description="問題のファイルを取り込むと、ここに科目が並びます。"
        />
      </>
    );
  }
  return <ManageView subjects={manage.subjects} selected={manage.selected} />;
}
