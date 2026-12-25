import { readFileSync } from "node:fs";
import { extractAppColors } from "../src/server/app-colors";
import { expect, type Page } from "./fixtures";

// 今の画面がどのテーマで出ているかを確かめる。
// テーマの絵の形と色は scene-themes.spec.ts で撮る。ここでは、どのテーマの絵が見えているかと、紙の色と上の帯の色で、代表の海の旅を確かめる

// 上の帯の色（theme-color）。値を書き写さず、トークンから取り出す
export const colors = extractAppColors(
  readFileSync("src/styles/tokens.css", "utf8"),
);

export function themeColor(page: Page) {
  return page.locator('meta[name="theme-color"]');
}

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

export async function expectNight(page: Page) {
  await expect(page.locator("html")).toHaveAttribute(
    "data-scene-theme",
    "night",
  );
  await expect(themeColor(page)).toHaveAttribute("content", colors.bar.night);
  await expect.poll(() => visibleArts(page)).toEqual(["night"]);
}

export async function expectSea(page: Page) {
  await expect(page.locator("html")).toHaveAttribute("data-scene-theme", "sea");
  // 紙の地の色相（--hue-base）
  await expect(page.locator("body")).toHaveCSS("background-color", / 215\)$/);
  await expect(themeColor(page)).toHaveCount(1);
  await expect(themeColor(page)).toHaveAttribute("content", colors.bar.sea);
  await expect.poll(() => visibleArts(page)).toEqual(["sea"]);
}
