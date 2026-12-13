import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { withVerifyFull } from "../src/server/db/connection-url";
import * as schema from "../src/server/db/schema";

// 画面のテストから、test（CI では使い捨て）のデータベースにつなぎ、run が終わったら（失敗しても）接続を閉じる
export async function withDatabase<T>(
  run: (db: NodePgDatabase<typeof schema>) => Promise<T>,
): Promise<T> {
  const pool = new Pool({
    connectionString: withVerifyFull(process.env.DATABASE_URL),
  });
  try {
    return await run(drizzle({ client: pool, schema }));
  } finally {
    await pool.end();
  }
}
