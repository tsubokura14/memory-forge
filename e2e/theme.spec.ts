import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { extractAppColors } from "../src/server/app-colors";
import { expect, test } from "./fixtures";
import { SIGNED_IN_STATE } from "./test-user";

// 明るさの仕組み（docs/design.md の「テーマ」）。Settings で選ぶところのほかは、ログインしていない状態の Login で確かめる

// 上の帯の色（theme-color）に合わせる地の色。値を書き写さず、トークンから取り出す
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
  await expect(themeColor(page)).toHaveAttribute("content", colors.dark.bg);

  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(themeColor(page)).toHaveAttribute("content", colors.light.bg);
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

  test("上の帯の色が、選んだテーマの地にその場で変わり、画面を移ってもそのまま", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/settings");
    await page.getByRole("radio", { name: "ダーク" }).click();
    await expect(themeColor(page)).toHaveAttribute("content", colors.dark.bg);

    await page.getByRole("radio", { name: "ライト" }).click();
    await expect(themeColor(page)).toHaveAttribute("content", colors.light.bg);

    await page.getByRole("radio", { name: "ダーク" }).click();
    await page.getByRole("link", { name: "memory-forge" }).click();
    await expect(page).toHaveURL("/");
    await expect(themeColor(page)).toHaveCount(1);
    await expect(themeColor(page)).toHaveAttribute("content", colors.dark.bg);
  });
});
