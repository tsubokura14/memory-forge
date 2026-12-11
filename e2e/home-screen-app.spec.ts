import { readFileSync } from "node:fs";
import { extractAppColors } from "../src/server/app-colors";
import { expect, test } from "./fixtures";

// ホーム画面に追加して開くための情報とアイコン（docs/specs/home-screen-app.md）。
// ブラウザはマニフェストとアイコンを cookie を付けずに読むので、どれもログインしていない状態で確かめる

// 開いた直後と Android の下の帯の色。値を書き写さず、トークンから取り出す
const colors = extractAppColors(readFileSync("src/styles/tokens.css", "utf8"));

test("ログインしていなくてもマニフェストを読め、名前・開き方・色が決まっている", async ({
  request,
}) => {
  const response = await request.get("/manifest.webmanifest", {
    maxRedirects: 0,
  });
  expect(response.status()).toBe(200);
  const manifest = await response.json();
  expect(manifest).toMatchObject({
    name: "memory-forge",
    short_name: "memory-forge",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: colors.dark.bg,
    theme_color: colors.dark.bg,
  });

  // マニフェストのアイコンは、どれもログインせずに PNG で読める
  const icons = manifest.icons as { src: string; type: string }[];
  expect(icons.length).toBeGreaterThan(0);
  for (const icon of icons) {
    expect(icon.type).toBe("image/png");
    const image = await request.get(icon.src, { maxRedirects: 0 });
    expect(image.status()).toBe(200);
    expect(image.headers()["content-type"]).toBe("image/png");
  }
});

test("Login の <head> に、マニフェストと iPhone 用の全画面の印・タイトルがある", async ({
  page,
}) => {
  await page.goto("/login");
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    /^\/manifest\.webmanifest(\?|$)/,
  );
  await expect(
    page.locator('meta[name="mobile-web-app-capable"]'),
  ).toHaveAttribute("content", "yes");
  await expect(
    page.locator('meta[name="apple-mobile-web-app-title"]'),
  ).toHaveAttribute("content", "memory-forge");
});

// マニフェストに似た URL は、今と同じく Login に移す
for (const path of ["/manifest.json", "/manifest.webmanifest/x"]) {
  test(`ログインしていないと ${path} は Login に移る`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers()["location"]).toMatch(/\/login\?next=/);
  });
}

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
