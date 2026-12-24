import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { extractAppColors } from "../src/server/app-colors";
import { expect, menuLink, openMenu, test } from "./fixtures";
import { resetQuestions, testQuestion } from "./questions";
import { SIGNED_IN_STATE } from "./test-user";

// ホーム画面に追加して開くための情報とアイコン（docs/specs/home-screen-app.md）。
// ブラウザはマニフェストとアイコンを cookie を付けずに読むので、どれもログインしていない状態で確かめる
// （ログインが要るのは、最後の「ログインしているとき」だけ）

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
    background_color: colors.launch,
    theme_color: colors.launch,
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

// 引っ張っての更新（y）と、左右のフリックでの前後の画面への移動（x）。auto なら起き、none なら起きない。
// 端末の操作そのものはテストで再現できないので、<html> に効いている値を見る
async function expectOverscroll(page: Page, x: string, y: string) {
  await expect(page.locator("html")).toHaveCSS("overscroll-behavior-x", x);
  await expect(page.locator("html")).toHaveCSS("overscroll-behavior-y", y);
}

test("Login は、引っ張っても更新されない", async ({ page }) => {
  await page.goto("/login");
  await expectOverscroll(page, "auto", "none");
});

test.describe("ログインしているとき", () => {
  test.use({ storageState: SIGNED_IN_STATE });

  test("Home だけ引っ張って更新でき、アプリの中のリンクで行き来しても、今いる画面に合わせて変わる", async ({
    page,
  }) => {
    const home = page.getByRole("link", { name: "ホームへ戻る" });
    await page.goto("/");
    await expectOverscroll(page, "auto", "auto");

    await openMenu(page);
    await menuLink(page, "設定").click();
    await expect(page).toHaveURL("/settings");
    await expectOverscroll(page, "auto", "none");

    await home.click();
    await expect(page).toHaveURL("/");
    await expectOverscroll(page, "auto", "auto");

    // ほかの画面から開いたときも、Home に移ると更新でき、離れると止まる
    await page.goto("/settings");
    await expectOverscroll(page, "auto", "none");
    await home.click();
    await expect(page).toHaveURL("/");
    await expectOverscroll(page, "auto", "auto");
    await page.goBack();
    await expect(page).toHaveURL("/settings");
    await expectOverscroll(page, "auto", "none");
  });

  test("Solve の間だけ、左右のフリックで前後の画面に移らない", async ({
    page,
  }) => {
    await resetQuestions([
      { name: "Python", questions: [testQuestion("q1"), testQuestion("q2")] },
    ]);
    await page.goto("/");
    await page
      .getByRole("main")
      .locator('a[href^="/subjects/"]')
      .first()
      .click();
    const start = page.getByRole("button", { name: /解きはじめる$/ });
    await expect(start).toBeVisible();
    await expectOverscroll(page, "auto", "none");

    await start.click();
    await expect(page.getByText("1 / 2", { exact: true })).toBeVisible();
    await expectOverscroll(page, "none", "none");

    await page.getByRole("button", { name: "やめる" }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "やめる" })
      .click();
    await expect(start).toBeVisible();
    await expectOverscroll(page, "auto", "none");
  });
});
