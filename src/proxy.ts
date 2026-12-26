import { type NextRequest, NextResponse } from "next/server";
import { getSession } from "@/server/auth/session";

// ログインしていなくても開ける画面（docs/design.md の「ログインの確かめ」）
const PUBLIC_PATHS = new Set(["/login"]);

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const { session, headers } = await getSession(request.headers);

  if (PUBLIC_PATHS.has(pathname)) {
    if (session && request.method === "GET") {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  if (!session) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname + search);
    return isServerAction(request)
      ? redirectAction(login)
      : NextResponse.redirect(login);
  }

  const response = NextResponse.next();
  // 期限を延ばしたときの cookie を、ブラウザに返す
  for (const cookie of headers.getSetCookie()) {
    response.headers.append("set-cookie", cookie);
  }
  // sign out したあと、ブラウザの戻るで、前の画面を保存したものから出さないようにする
  response.headers.set("cache-control", "private, no-store");
  return response;
}

function isServerAction(request: NextRequest) {
  return request.method === "POST" && request.headers.has("next-action");
}

// サーバーアクションの通信を、アクションの中の redirect と同じヘッダーで、Login に移す（中身を付けないので、ページごと読み込み直して移る）。
// 番号は、移るかどうかには関わらない。ログインしていないことを表す 401 にする。
// 307 で返すと、ブラウザは画面ではなくアクションの返事として /login を読み、画面が移らずにアクションの失敗になる。
// 前提（崩れたら見直す）：x-action-redirect は Next.js の中の決まりで、公式の文書にはない（next の server-action-reducer.js が読む）。
// Next.js の版を上げて変わったら、e2e/session-expired.spec.ts で気づける
function redirectAction(to: URL) {
  return new NextResponse(null, {
    status: 401,
    headers: { "x-action-redirect": `${to.pathname}${to.search};push` },
  });
}

export const config = {
  // Next.js が配るファイル（JavaScript、CSS、書体）と、Google からの戻り先（/api/auth/）には動かさない。
  // マニフェストとアイコンを外す理由は docs/design.md の「ログインの確かめ」
  matcher: [
    "/((?!_next/|favicon.ico|api/auth/|manifest\\.webmanifest$|icon/(?:32|192|512)$|apple-icon$).*)",
  ],
};
