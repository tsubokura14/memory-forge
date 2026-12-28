import { readFileSync } from "node:fs";
import type { Locator, Page } from "@playwright/test";
import { expect, expectFullPage, test } from "./fixtures";
import type { TestQuestion } from "./questions";
import {
  answer,
  button,
  decorators,
  fence,
  toFourth,
  toFourthUnselected,
} from "./study";
import { SIGNED_IN_STATE } from "./test-user";

// 問題文・選択肢・解説の本文（src/styles/question-body.css）のテスト

test.use({ storageState: SIGNED_IN_STATE });

// 解説の見本。Windows で取り出すと改行が CRLF になるので、LF にそろえる
function sample(name: "long" | "all") {
  return readFileSync(`e2e/explanations/${name}.md`, "utf8").replaceAll(
    "\r\n",
    "\n",
  );
}

// 4問目（k3f9a2）の中身を差し替える
function withFourth(overrides: Partial<TestQuestion>) {
  return decorators.map((q) =>
    q.id === "k3f9a2" ? { ...q, ...overrides } : q,
  );
}

// 4問目に答えて、解説を開く
async function openExplanation(page: Page, explanation: string) {
  await toFourthUnselected(page, withFourth({ explanation }));
  await answer(page, "A");
  await button(page, "解説を見る").click();
  await expect(page.getByText("解説", { exact: true })).toBeVisible();
}

const mobile = { width: 390, height: 844 };

for (const name of ["long", "all"] as const) {
  test(`solve-explanation-${name}：解説を、決めた見た目で出す`, async ({
    page,
  }) => {
    await openExplanation(page, sample(name));
    for (const image of await page.locator(".question-body img").all()) {
      await expect(image).toHaveJSProperty("complete", true);
      await expect(image).not.toHaveJSProperty("naturalWidth", 0);
    }
    const desktop = page.viewportSize()!;
    await expectFullPage(page, `solve-explanation-${name}.png`);
    await page.setViewportSize(mobile);
    await expectFullPage(page, `solve-explanation-${name}-mobile.png`);
    await page.setViewportSize(desktop);
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expectFullPage(page, `solve-explanation-${name}-dark.png`);
  });
}

test("solve-question-mobile：スマホの幅で、問題文のコードと選択肢を出す", async ({
  page,
}) => {
  await toFourth(page);
  await page.setViewportSize(mobile);
  await expectFullPage(page, "solve-question-mobile.png");
});

test("問題文のコードを写すと、行番号は入らない", async ({ page }) => {
  await toFourth(page);
  const code = page.locator('[data-body="question"] pre');
  await expect(code).toHaveClass(/line-numbers/);
  const copied = await code.evaluate((pre) => {
    window.getSelection()!.selectAllChildren(pre);
    return window.getSelection()!.toString();
  });
  const written = decorators[3].text.split(`${fence}python\n`)[1];
  expect(copied.trimEnd()).toBe(written.replace(`\n${fence}`, ""));
});

test("開閉するコールアウトは、押すと中身が出て、もう一度押すと隠れる", async ({
  page,
}) => {
  await openExplanation(page, sample("all"));
  const title = page.getByText("開くと答えが出る", { exact: true });
  const content = page.getByText("開閉するコールアウトの中身。");
  await expect(title).toBeVisible();
  await expect(content).toBeHidden();
  await title.click();
  await expect(content).toBeVisible();
  await title.click();
  await expect(content).toBeHidden();
});

async function expectNoPageOverflow(page: Page) {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
}

// 中身が枠より長く、その枠の中で横に送れることを、count 個の全部で確かめる
async function expectScrollsInside(boxes: Locator, count: number) {
  await expect(boxes).toHaveCount(count);
  for (const box of await boxes.all()) {
    const { scrollWidth, clientWidth, moved } = await box.evaluate((el) => {
      el.scrollLeft = 40;
      return {
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
        moved: el.scrollLeft,
      };
    });
    expect(scrollWidth).toBeGreaterThan(clientWidth);
    expect(moved).toBeGreaterThan(0);
  }
}

test("幅 320px でも画面全体は横にはみ出さず、長いコード・表・数式は、その枠の中で横に送れる", async ({
  page,
}) => {
  const values = Array.from({ length: 12 }, (_, i) => `value_${i}`).join(", ");
  const longCode = [`${fence}python`, `result = [${values}]`, fence].join("\n");
  // 分数の中では折り返せない
  const terms = Array.from({ length: 16 }, (_, i) => `x_{${i}}`).join(" + ");
  const longMath = `\\frac{${terms}}{n}`;
  const explanation = [
    longCode,
    "",
    "| 名前 | 説明 | もう1つの説明 | 計算量 |",
    "| --- | --- | --- | --- |",
    "| `append` | 末尾に1つ足す。リストそのものを変えて、`None` を返す | 決めた場所に入れる。後ろの要素を1つずつずらす | 平均 $O(1)$ |",
    "",
    "$$",
    longMath,
    "$$",
    "",
    `文の中の長い数式 $${longMath}$ が続く。`,
    "",
    `- 項目の中の長い数式 $${longMath}$ が続く。`,
  ].join("\n");
  await page.setViewportSize({ width: 320, height: 700 });
  await toFourthUnselected(
    page,
    withFourth({
      text: `次のコードの結果はどれか。\n${longCode}`,
      choices: [longCode, `前の文\n${longCode}`, "`None`", "エラー"],
      explanation,
    }),
  );
  await expectNoPageOverflow(page);
  await expectScrollsInside(page.locator('[data-body="question"] pre'), 1);
  await expectScrollsInside(page.locator('[data-body="choice"] pre'), 2);

  await answer(page, "A");
  await button(page, "解説を見る").click();
  await expect(page.getByText("解説", { exact: true })).toBeVisible();
  await expectNoPageOverflow(page);
  const body = page.locator('[data-body="explanation"]');
  await expectScrollsInside(body.locator("pre"), 1);
  await expectScrollsInside(body.locator(".table-scroll"), 1);
  await expectScrollsInside(body.locator(".katex-display"), 1);
  // 文の中の数式は、段落やリストごと送る
  await expectScrollsInside(body.locator("> p"), 1);
  await expectScrollsInside(body.locator("> ul"), 1);
});
