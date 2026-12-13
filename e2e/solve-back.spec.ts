import type { Page } from "@playwright/test";
import { expect, pressBack, test, waitForBackGuard } from "./fixtures";
import { countAnswers, resetQuestions } from "./questions";
import {
  answer,
  button,
  choice,
  missedRows,
  next,
  start,
  topicQuestions,
} from "./study";
import { SIGNED_IN_STATE } from "./test-user";

test.use({ storageState: SIGNED_IN_STATE });

// Home から Subject を開き、3問（正解はどれも C）を解きはじめる。「戻る」で Home に移るかを見るため、Home から入る
async function startFromHome(page: Page) {
  await resetQuestions([
    { name: "Python", questions: topicQuestions("Async", 3) },
  ]);
  await page.goto("/");
  await page.getByRole("main").locator('a[href^="/subjects/"]').first().click();
  await start(page).click();
  await expect(page.getByText("1 / 3", { exact: true })).toBeVisible();
}

// 「戻る」で「途中でやめますか？」が出ることを確かめ、「続ける」で閉じる
async function backAndContinue(page: Page) {
  const dialog = page.getByRole("dialog");
  await pressBack(page, { guarded: true });
  await expect(dialog).toContainText("途中でやめますか？");
  await dialog.getByRole("button", { name: "続ける" }).click();
  await expect(dialog).toBeHidden();
}

test("Solve で「戻る」を押すと「途中でやめますか？」を出し、「続ける」で、選んだ答え・答えたあと・解説のままの続きに戻る。解き直しの回も同じ", async ({
  page,
}) => {
  await startFromHome(page);
  await choice(page, "A").click();
  await backAndContinue(page);
  await expect(page.getByText("1 / 3", { exact: true })).toBeVisible();
  await expect(choice(page, "A")).toHaveAttribute("aria-pressed", "true");

  await button(page, "答え合わせする").click();
  await expect(page.getByText("不正解。答えは C")).toBeVisible();
  await backAndContinue(page);
  await expect(page.getByText("不正解。答えは C")).toBeVisible();

  await button(page, "解説を見る").click();
  await backAndContinue(page);
  await expect(page.getByText("解説", { exact: true })).toBeVisible();

  await next(page);
  await answer(page, "C");
  await next(page);
  await answer(page, "C");
  await next(page);
  await button(page, "間違えた問題を解き直す").click();
  await expect(page.getByText("1 / 1", { exact: true })).toBeVisible();
  await backAndContinue(page);
  await expect(page.getByText("1 / 1", { exact: true })).toBeVisible();
});

test("Solve で続けて何度「戻る」を押しても、ダイアログが開く・閉じるをくり返すだけで移らない。やめたあとの Setup では、1回で Home に移る", async ({
  page,
}) => {
  await startFromHome(page);
  const url = page.url();
  const dialog = page.getByRole("dialog");
  for (let i = 0; i < 3; i++) {
    await pressBack(page, { guarded: true });
    await expect(dialog).toContainText("途中でやめますか？");
    await pressBack(page, { guarded: true });
    await expect(dialog).toBeHidden();
  }
  await expect(page).toHaveURL(url);
  await expect(page.getByText("1 / 3", { exact: true })).toBeVisible();

  await pressBack(page, { guarded: true });
  await dialog.getByRole("button", { name: "やめる" }).click();
  await expect(start(page)).toBeVisible();
  await pressBack(page, { guarded: false });
  await expect(page).toHaveURL("/");
});

test("選ばずに答え合わせの確認で「戻る」を押すと、確認を閉じるだけで、何も記録しない", async ({
  page,
}) => {
  await startFromHome(page);
  const dialog = page.getByRole("dialog");
  await button(page, "答え合わせする").click();
  await expect(dialog).toContainText("選ばずに答え合わせしますか？");
  await pressBack(page, { guarded: true });
  await expect(dialog).toBeHidden();
  await expect(button(page, "答え合わせする")).toBeEnabled();
  expect(await countAnswers()).toBe(0);
});

// 1問目だけを間違えて、Result まで進める
async function toResultFromHome(page: Page) {
  await startFromHome(page);
  for (const letter of ["A", "C", "C"]) {
    await answer(page, letter);
    await next(page);
  }
  await expect(page.getByText("解き終わりました")).toBeVisible();
}

test("最後まで解いた Result では、1回の「戻る」で Home に移る", async ({
  page,
}) => {
  await toResultFromHome(page);
  await pressBack(page, { guarded: false });
  await expect(page).toHaveURL("/");
});

test("見直しで「戻る」を押すと Result に戻り、そこからは1回の「戻る」で Home に移る", async ({
  page,
}) => {
  await toResultFromHome(page);
  await missedRows(page).first().click();
  await expect(button(page, "結果に戻る")).toBeVisible();
  await pressBack(page, { guarded: true });
  await expect(page.getByText("解き終わりました")).toBeVisible();

  // 「結果に戻る」で戻ったあとも同じ
  await missedRows(page).first().click();
  await button(page, "結果に戻る").click();
  await expect(page.getByText("解き終わりました")).toBeVisible();
  await pressBack(page, { guarded: false });
  await expect(page).toHaveURL("/");
});

test("Solve の途中で読み込み直すと Setup になり、1回の「戻る」で Home に移る", async ({
  page,
}) => {
  await startFromHome(page);
  await answer(page, "A");
  await waitForBackGuard(page, true);
  await page.reload();
  await expect(start(page)).toBeVisible();
  await pressBack(page, { guarded: false });
  await expect(page).toHaveURL("/");
});
