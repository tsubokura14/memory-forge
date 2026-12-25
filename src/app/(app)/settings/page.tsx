import { headers } from "next/headers";
import { Suspense } from "react";
import { Banner } from "@/components/banner";
import { RetryButton } from "@/components/retry-button";
import {
  type GoogleAccount,
  listGoogleAccounts,
  splitGoogleAccounts,
} from "@/server/auth/google-accounts";
import { linkErrorFromGoogle } from "@/server/auth/google-errors";
import { getSession } from "@/server/auth/session";
import { SmallScene } from "../small-scene";
import { BrightnessPicker } from "./brightness-picker";
import { GoogleAccounts } from "./google-accounts";
import { SceneThemePicker } from "./scene-theme-picker";

// 設定。テーマと明るさと、Google アカウント
export default function SettingsPage({ searchParams }: PageProps<"/settings">) {
  return (
    <SmallScene title="設定" back={{ href: "/", label: "ホームへ戻る" }}>
      <div className="flex flex-col gap-9">
        <Section
          title="テーマ"
          description="絵と色が、どの画面でも変わります。この端末に保存します。"
        >
          <SceneThemePicker />
        </Section>
        <Section
          title="明るさ"
          description="「端末に合わせる」は OS の設定に従います。この端末に保存します。"
        >
          <BrightnessPicker />
        </Section>
        <Section
          title="Google アカウント"
          description="紐づけたアカウントでも、ログインできます。"
        >
          {/* 仕様では読み込み中の別の表示はないので、読み終わるまで何も出さない */}
          <Suspense fallback={null}>
            <AccountCard searchParams={searchParams} />
          </Suspense>
        </Section>
      </div>
    </SmallScene>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="text-base font-bold">{title}</h2>
      <p className="mt-1 mb-3 text-xs text-muted">{description}</p>
      {children}
    </section>
  );
}

async function AccountCard({
  searchParams,
}: Pick<PageProps<"/settings">, "searchParams">) {
  const { session } = await getSession(await headers());
  // proxy がログインしていない人を Login に移すので、ここには来ない
  if (!session) return null;
  const { error } = await searchParams;

  let google: { owner: string; added: GoogleAccount[] } | null;
  try {
    google = splitGoogleAccounts(
      session.user.email,
      await listGoogleAccounts(session.user.id),
    );
  } catch {
    google = null;
  }

  return (
    <div className="rounded-md bg-surface px-4 pt-4 pb-3">
      {google ? (
        <GoogleAccounts
          owner={google.owner}
          accounts={google.added}
          linkFailed={linkErrorFromGoogle(
            typeof error === "string" ? error : undefined,
          )}
        />
      ) : (
        <Banner action={<RetryButton />}>
          Google アカウントを読み込めませんでした。
        </Banner>
      )}
    </div>
  );
}
