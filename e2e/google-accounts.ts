import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import * as schema from "../src/server/db/schema";
import { withDatabase } from "./database";
import { TEST_USER } from "./test-user";

// 画面のテストで、テスト用のユーザーに紐づけた Google アカウントを入れ直す。emails は Settings で足したもの。
// 本物の Google の画面は通せないので、Better Auth が紐づけたときと同じ形の account の行を直接入れる
export async function resetGoogleAccounts(emails: string[] = []) {
  await withDatabase(async (db) => {
    const [owner] = await db
      .select({ id: schema.user.id })
      .from(schema.user)
      .where(eq(schema.user.email, TEST_USER.email));
    await db
      .delete(schema.account)
      .where(
        and(
          eq(schema.account.userId, owner.id),
          eq(schema.account.providerId, "google"),
        ),
      );
    // 本番では Google でしか入れないので、自分の Google アカウントの行がいつもある（Login で初めて入ったときに自動で紐づく）。
    // Better Auth は最後の1つの行を外させないので、この行がないと、足したものの最後の1つを外せない。
    // 紐づけた順に並ぶので、自分の行をいちばん前にして、1秒ずつずらして入れる
    await db.insert(schema.account).values(
      [TEST_USER.email, ...emails].map((email, i) => {
        const linkedAt = new Date(Date.UTC(2026, 10, 1, 0, 0, i));
        return {
          id: randomUUID(),
          accountId: randomUUID(),
          providerId: "google",
          userId: owner.id,
          idToken: fakeIdToken(email),
          createdAt: linkedAt,
          updatedAt: linkedAt,
        };
      }),
    );
  });
}

// Google の ID トークンと同じ形（ヘッダー.中身.署名）。アプリは中身の email だけを読む
function fakeIdToken(email: string) {
  const part = (value: object) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${part({ alg: "RS256" })}.${part({ email })}.sig`;
}
