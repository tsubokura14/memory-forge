import { Suspense } from "react";
import { HammerStar } from "@/components/hammer-star";
import { SceneLayout } from "@/components/scene/scene-layout";
import { signInErrorFromGoogle } from "@/server/auth/google-errors";
import { SignInForm } from "./sign-in-form";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <SceneLayout scene="login">
      <div className="mx-auto flex w-full max-w-sm grow flex-col pb-10 sm:justify-center sm:px-4 sm:pt-10">
        {/* スマホの幅では、絵と紙の境目に、半分ずつ重ねる */}
        <HammerStar rounded className="-mt-10.5 size-21 self-center sm:mt-0" />
        <h1 className="mt-4 mb-7 text-center text-lg font-bold">
          memory-forge
        </h1>
        <Suspense fallback={<SignInFormSkeleton />}>
          <SignInFormWithNext searchParams={searchParams} />
        </Suspense>
      </div>
    </SceneLayout>
  );
}

async function SignInFormWithNext({
  searchParams,
}: Pick<PageProps<"/login">, "searchParams">) {
  const { next, error } = await searchParams;
  return (
    <SignInForm
      next={typeof next === "string" ? next : null}
      initialResult={
        signInErrorFromGoogle(typeof error === "string" ? error : undefined) ??
        "idle"
      }
    />
  );
}

// docs/ui.md の「読み込み中」。フォームと同じ形の枠を点滅させる
function SignInFormSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-13 rounded-full bg-surface" />
    </div>
  );
}
