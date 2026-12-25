import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { extractAppColors } from "../src/server/app-colors";
import { expect, menuLink, openMenu, test } from "./fixtures";
import { signedInCookies } from "./session";
import { SIGNED_IN_STATE } from "./test-user";

// 明るさとテーマの仕組み（docs/design.md の「テーマと明るさ」）。Settings で選ぶところのほかは、ログインしていない状態の Login で確かめる

// 上の帯の色（theme-color）。値を書き写さず、トークンから取り出す
const colors = extractAppColors(readFileSync("src/styles/tokens.css", "utf8"));

function themeColor(page: Page) {
  return page.locator('meta[name="theme-color"]');
}

test("選んだことがなければ、OS の設定に合わせ、OS を変えるとその場で変わる", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/login");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("端末に dark を覚えていれば、OS が明るくても、読み直しても暗い", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/login");
  await page.evaluate(() => localStorage.setItem("theme", "dark"));

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test.describe("Settings で選ぶ", () => {
  test.use({ storageState: SIGNED_IN_STATE });

  test("上の帯の色は、明るさを変えても、画面を移っても、絵の上の色のまま", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/settings");
    await page.getByRole("radio", { name: "ライト" }).click();
    await expect(themeColor(page)).toHaveAttribute("content", colors.bar.night);

    await page.getByRole("radio", { name: "ダーク" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(themeColor(page)).toHaveAttribute("content", colors.bar.night);

    await page.getByRole("link", { name: "ホームへ戻る" }).click();
    await expect(page).toHaveURL("/");
    await expect(themeColor(page)).toHaveCount(1);
    await expect(themeColor(page)).toHaveAttribute("content", colors.bar.night);
  });
});

// 見えている絵のテーマ。サーバーの HTML には、すべてのテーマの絵が入っている
function visibleArts(page: Page) {
  return page
    .locator("[data-art-theme]")
    .evaluateAll((arts) =>
      arts
        .filter((art) => art.checkVisibility())
        .map((art) => art.getAttribute("data-art-theme")),
    );
}

// テーマの絵の形と色は scene-themes.spec.ts で撮る。ここでは、どのテーマの絵が見えているかと、紙の色と上の帯の色で、代表の海の旅を確かめる
async function expectNight(page: Page) {
  await expect(page.locator("html")).toHaveAttribute(
    "data-scene-theme",
    "night",
  );
  await expect(themeColor(page)).toHaveAttribute("content", colors.bar.night);
  await expect.poll(() => visibleArts(page)).toEqual(["night"]);
}

async function expectSea(page: Page) {
  await expect(page.locator("html")).toHaveAttribute("data-scene-theme", "sea");
  // 紙の地の色相（--hue-base）
  await expect(page.locator("body")).toHaveCSS("background-color", / 215\)$/);
  await expect(themeColor(page)).toHaveCount(1);
  await expect(themeColor(page)).toHaveAttribute("content", colors.bar.sea);
  await expect.poll(() => visibleArts(page)).toEqual(["sea"]);
}

function chooseSea(page: Page) {
  return page.evaluate(() => localStorage.setItem("scene-theme", "sea"));
}

test("テーマを選んだことがない・知らない値を覚えているときは、一晩の旅", async ({
  page,
}) => {
  await page.goto("/login");
  await expectNight(page);

  await page.evaluate(() => localStorage.setItem("scene-theme", "moon"));
  await page.reload();
  await expectNight(page);
});

test("アプリの JavaScript が動く前から、選んだテーマで出る", async ({
  page,
}) => {
  await page.goto("/login");
  await chooseSea(page);

  await page.route(/\/_next\/static\/.*\.js/, (route) => route.abort());
  await page.reload();
  await expectSea(page);
});

test("覚えられないブラウザでも、エラーにならず一晩の旅で出る", async ({
  page,
}) => {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("denied", "SecurityError");
      },
    });
  });
  await page.goto("/login");
  await expectNight(page);
  await expect(
    page.getByRole("button", { name: "Google でログインする" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("ほかのタブで選び直すと、開いているタブも変わる", async ({
  page,
  context,
}) => {
  await page.goto("/login");
  await expectNight(page);

  const other = await context.newPage();
  await other.goto("/login");
  await chooseSea(other);
  await expectSea(page);
  // 動き出したあとは、選んだ1つの絵だけを持つ
  await expect(page.locator("[data-art-theme]")).toHaveCount(1);
});

test.describe("ほかの画面から戻る", () => {
  test.use({ storageState: SIGNED_IN_STATE });

  // 前の画面は、隠れて残っている間、テーマの変化を受け取らない
  test("隠れている間にテーマが変わっても、戻ると選んだ絵で出る", async ({
    page,
    context,
  }) => {
    await page.goto("/");
    await expectNight(page);
    await openMenu(page);
    await menuLink(page, "設定").click();
    await expect(page).toHaveURL("/settings");

    const other = await context.newPage();
    await other.goto("/login");
    await chooseSea(other);
    await expectSea(page);

    await page.getByRole("link", { name: "ホームへ戻る" }).click();
    await expect(page).toHaveURL("/");
    await expectSea(page);
  });
});

// ログアウトするとセッションが消えるので、保存したログインの状態を使わず、ここで作ったセッションで試す
test("ログアウトしても、選んだテーマのまま", async ({ page, baseURL }) => {
  await page.context().addCookies(await signedInCookies(baseURL ?? ""));
  await page.goto("/settings");
  await chooseSea(page);
  await page.reload();
  await expectSea(page);

  await openMenu(page);
  await page.getByRole("button", { name: "ログアウト" }).click();
  await expect(page).toHaveURL("/login");
  await expectSea(page);
  await page.reload();
  await expectSea(page);
});
