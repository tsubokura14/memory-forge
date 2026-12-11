import { expect, test } from "./fixtures";

// ホーム画面に追加して開くための情報とアイコン（docs/changes/2026-12-12-add-home-screen-app.md）。
// ブラウザはアイコンを cookie を付けずに読むので、どれもログインしていない状態で確かめる

const ICONS = ["/icon/32", "/icon/192", "/icon/512", "/apple-icon"];

for (const path of ICONS) {
  test(`ログインしていなくても ${path} を PNG で読める`, async ({
    request,
  }) => {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/png");
  });
}

// 決まった URL だけを外し、その下や似た URL は今と同じく Login に移す
for (const path of ["/icon", "/icon/64", "/icon/192/x", "/apple-icon-x"]) {
  test(`ログインしていないと ${path} は Login に移る`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers()["location"]).toMatch(/\/login\?next=/);
  });
}

// Next.js は /icon の3つの大きさをどれも link rel="icon" で出す。タブはいちばん小さい 32x32 を使う
test("ブラウザのタブのアイコンは /icon/32", async ({ page }) => {
  await page.goto("/login");
  await expect(page.locator('link[rel="icon"][sizes="32x32"]')).toHaveAttribute(
    "href",
    /^\/icon\/32(\?|$)/,
  );
});

// アイコンの画像を、基準の画像と比べる
test("app-icon-home", async ({ request }) => {
  const response = await request.get("/icon/512");
  expect(await response.body()).toMatchSnapshot("app-icon-home.png");
});

test("app-icon-tab", async ({ request }) => {
  const response = await request.get("/icon/32");
  expect(await response.body()).toMatchSnapshot("app-icon-tab.png");
});
