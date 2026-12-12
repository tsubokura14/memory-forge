// CI の使い捨ての PostgreSQL に証明書を作り、verify-full でつなげるようにする（docs/design.md の「CI の使い捨てのデータベース」）
//   DATABASE_URL=<使い捨ての接続先> node scripts/ci-database.mjs <証明書を書くファイル>
// 書いた証明書は、このあとに動かす node に NODE_EXTRA_CA_CERTS で渡す
import { writeFileSync } from "node:fs";
import { Client } from "pg";

const [certFile] = process.argv.slice(2);
const connectionString = process.env.DATABASE_URL;

if (!certFile || !connectionString) {
  console.error(
    "使い方: DATABASE_URL=<接続先> node scripts/ci-database.mjs <証明書を書くファイル>",
  );
  process.exit(1);
}

const { hostname } = new URL(connectionString);

// まだ証明書がないので、ここだけは withVerifyFull を通さずにつなぐ
const setup = new Client({ connectionString, ssl: false });
await setup.connect();
// screens のジョブのコンテナには docker のコマンドがないので、SQL から PostgreSQL の中の openssl を動かす。
// 動く場所は、PostgreSQL のデータのフォルダ（server.crt・server.key の既定の置き場所）
await setup.query(`
  COPY (SELECT 1) TO PROGRAM
  'cat > /dev/null && umask 077 && openssl req -new -x509 -days 1 -nodes -subj /CN=${hostname} -addext subjectAltName=DNS:${hostname} -out server.crt -keyout server.key'
`);
const { rows } = await setup.query(
  "SELECT pg_read_file('server.crt') AS certificate",
);
const ca = rows[0].certificate;
await setup.query("ALTER SYSTEM SET ssl = on");
await setup.query("SELECT pg_reload_conf()");
await setup.end();

// 設定の読み直しは、少しあとから効く
for (let attempt = 1; ; attempt++) {
  const client = new Client({ connectionString, ssl: { ca } });
  try {
    await client.connect();
    await client.end();
    break;
  } catch (error) {
    if (attempt === 20) throw error;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
}

writeFileSync(certFile, ca);
