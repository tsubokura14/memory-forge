import type { Page } from "@playwright/test";
import { expect, menuLink, openMenu, test } from "./fixtures";
import { colors, expectNight, expectSea, themeColor } from "./scene-theme";
import { signedInCookies } from "./session";
import { SIGNED_IN_STATE } from "./test-user";

// 明るさとテーマの仕組み（docs/design.md の「テーマと明るさ」）。Settings で選ぶところのほかは、ログインしていない状態の Login で確かめる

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

  test("ほかのタブで明るさを選び直すと、開いているタブの明るさと、選ばれているものも変わる", async ({
    page,
    context,
  }) => {
    await page.goto("/settings");
    await expect(
      page.getByRole("radio", { name: "端末に合わせる" }),
    ).toBeChecked();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    const other = await context.newPage();
    await other.goto("/settings");
    await other.getByRole("radio", { name: "ダーク" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.getByRole("radio", { name: "ダーク" })).toBeChecked();
  });

  test("アプリの JavaScript が動く前は、明るさのどれにも印を付けない", async ({
    page,
  }) => {
    await page.route(/\/_next\/static\/.*\.js/, (route) => route.abort());
    await page.goto("/settings");
    const options = page
      .getByRole("radiogroup", { name: "明るさ" })
      .getByRole("radio");
    await expect(options).toHaveCount(3);
    await expect(
      options.and(page.getByRole("radio", { checked: true })),
    ).toHaveCount(0);
  });
});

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

// localStorage を使えないブラウザにする。返すのは、画面で起きたエラー
async function denyStorage(page: Page) {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("denied", "SecurityError");
      },
    });
  });
  return errors;
}

test("覚えられないブラウザでも、エラーにならず一晩の旅で出る", async ({
  page,
}) => {
  const errors = await denyStorage(page);
  await page.goto("/login");
  await expectNight(page);
  await expect(
    page.getByRole("button", { name: "Google でログインする" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test.describe("覚えられないブラウザの Settings", () => {
  test.use({ storageState: SIGNED_IN_STATE });

  test("テーマを押すと、エラーにならずその場で変わり、読み込み直すと一晩の旅に戻る", async ({
    page,
  }) => {
    const errors = await denyStorage(page);
    await page.goto("/settings");
    const sea = page.getByRole("radio", { name: "海の旅" });
    await sea.click();
    await expect(sea).toBeChecked();
    await expectSea(page);

    await page.reload();
    await expectNight(page);
    await expect(page.getByRole("radio", { name: "一晩の旅" })).toBeChecked();
    expect(errors).toEqual([]);
  });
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
    await expect(page.getByRole("radio", { name: "海の旅" })).toBeChecked();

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
