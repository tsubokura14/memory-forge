import type { Page } from "@playwright/test";
import { expect, scrollToTop, test } from "./fixtures";
import { testQuestion, resetQuestions } from "./questions";
import { signedInCookies } from "./session";
import { SIGNED_IN_STATE } from "./test-user";

// 絵の右上のメニューと、左上の「←」

function menuButton(page: Page) {
  return page.getByRole("button", { name: "メニュー" });
}

function menuLink(page: Page, name: string) {
  return page.getByRole("banner").getByRole("link", { name, exact: true });
}

async function openMenu(page: Page) {
  await menuButton(page).click();
  await expect(menuLink(page, "設定")).toBeVisible();
}

test("ログインには、メニューも「←」もない", async ({ page }) => {
  await page.goto("/login");
  await expect(
    page.getByRole("button", { name: "Google でログインする" }),
  ).toBeVisible();
  await expect(menuButton(page)).toHaveCount(0);
  await expect(page.getByRole("banner").getByRole("link")).toHaveCount(0);
});

test.describe("ログインしているとき", () => {
  test.use({ storageState: SIGNED_IN_STATE });

  test("メニューは、もう一度押す・外側を押す・Esc で閉じる", async ({
    page,
  }) => {
    await page.goto("/settings");
    await expect(menuLink(page, "設定")).toHaveCount(0);

    await openMenu(page);
    await expect(
      page.getByRole("button", { name: "ログアウト" }),
    ).toBeVisible();
    await menuButton(page).click();
    await expect(menuLink(page, "設定")).toHaveCount(0);

    await openMenu(page);
    await page.mouse.click(1000, 600);
    await expect(menuLink(page, "設定")).toHaveCount(0);

    await openMenu(page);
    await page.keyboard.press("Escape");
    await expect(menuLink(page, "設定")).toHaveCount(0);
    await expect(menuButton(page)).toBeFocused();
  });

  // 開いたメニューは紙の上に重なる（下に隠れていると、押せずに失敗する）
  for (const [name, width] of [
    ["スマホの幅", 390],
    ["広い幅", 1280],
  ] as const) {
    test(`${name}で、メニューから問題の管理と設定に移り、選ぶと閉じる`, async ({
      page,
    }) => {
      await resetQuestions([
        { name: "Python", questions: [testQuestion("q1")] },
      ]);
      await page.setViewportSize({ width, height: 700 });
      await page.goto("/settings");
      await openMenu(page);
      await menuLink(page, "問題の管理").click();
      await expect(page).toHaveURL("/manage");
      await expect(menuLink(page, "設定")).toHaveCount(0);

      await openMenu(page);
      await menuLink(page, "設定").click();
      await expect(page).toHaveURL("/settings");
      await expect(menuLink(page, "設定")).toHaveCount(0);

      // 今いる画面を選んだときも閉じる
      await openMenu(page);
      await menuLink(page, "設定").click();
      await expect(menuLink(page, "設定")).toHaveCount(0);
    });
  }

  test("「←」で、設定と問題の管理はホームへ、取り込みは問題の管理へ移る", async ({
    page,
  }) => {
    await page.goto("/settings");
    await page.getByRole("link", { name: "ホームへ戻る" }).click();
    await expect(page).toHaveURL("/");

    await page.goto("/manage/import");
    await page.getByRole("link", { name: "問題の管理へ戻る" }).click();
    await expect(page).toHaveURL("/manage");
    await page.getByRole("link", { name: "ホームへ戻る" }).click();
    await expect(page).toHaveURL("/");
  });

  test("スマホの幅で下へ送ると、絵は「←」とメニューごと上へ流れる", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 300 });
    await page.goto("/settings");
    await expect(
      page.getByRole("button", { name: "Google アカウントを紐づける" }),
    ).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 160));
    await expect(menuButton(page)).not.toBeInViewport();
    await expect(
      page.getByRole("link", { name: "ホームへ戻る" }),
    ).not.toBeInViewport();
    await scrollToTop(page);
    await expect(menuButton(page)).toBeInViewport();
  });
});

// ログアウトするとセッションが消えるので、保存したログインの状態を使わず、ここで作ったセッションで試す
test("メニューのログアウトで、ログインに移る", async ({ page, baseURL }) => {
  await page.context().addCookies(await signedInCookies(baseURL ?? ""));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/settings");
  await openMenu(page);
  await page.getByRole("button", { name: "ログアウト" }).click();
  await expect(page).toHaveURL("/login");

  await page.goto("/settings");
  await expect(page).toHaveURL("/login?next=%2Fsettings");
});
