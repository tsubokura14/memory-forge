import type { Page } from "@playwright/test";
import { expect, expectFullPage, FIXED_NOW, test } from "./fixtures";
import { insertAnswers, resetQuestions } from "./questions";
import { answer, choice, decorators, next, start } from "./study";
import { SIGNED_IN_STATE } from "./test-user";

// テーマごとの絵。一晩の旅は、ほかのテストで全部の画面を撮るので入れない。
// ほかのテーマは、絵の違う4つの画面を、スマホの幅のライトだけで撮る。テーマを足したら、ここに名前を足す
const themes = [
  "sea",
  "mountain",
  "train",
  "space",
  "sakura",
  "desert",
  "forest",
  "lighthouse",
  "festival",
];

const DAY = 24 * 60 * 60 * 1000;

// 解く絵が、10問のうち3問を不正解・正解・正解で終えたところになるまで答える
async function answerThree(page: Page) {
  for (const letter of ["B", "A", "A"]) {
    await answer(page, letter);
    await next(page);
  }
  await expect(page.getByText("4 / 10", { exact: true })).toBeVisible();
  await choice(page, "B").click();
}

// 4問目から最後まで、正解を選ぶ
async function answerRest(page: Page) {
  for (const question of decorators.slice(3)) {
    // 4問目の B は、もう選んでいる（もう一度押すと外れる）
    const letters = question.id === "k3f9a2" ? [] : question.correct;
    await answer(page, ...letters);
    await next(page);
  }
}

test.use({
  storageState: SIGNED_IN_STATE,
  viewport: { width: 390, height: 844 },
});

for (const theme of themes) {
  test(`${theme}：ホーム・解く準備・解く・結果の絵と色が、テーマのものになる`, async ({
    page,
  }) => {
    await resetQuestions([{ name: "Python", questions: decorators }]);
    // 今日を含めて12日続いている
    await insertAnswers(
      Array.from({ length: 12 }, (_, n) => ({
        questionId: decorators[n % 8].id,
        correct: n % 4 !== 0,
        answeredAt: new Date(new Date(FIXED_NOW).getTime() - n * DAY),
      })),
    );
    await page.addInitScript(
      (name) => localStorage.setItem("scene-theme", name),
      theme,
    );

    await page.goto("/");
    const python = page.getByRole("link", { name: "Python" });
    await expect(python).toBeVisible();
    // 連続日数は、科目とは別に読み込まれる。文字だけを見ると、届いてまだ画面に出ていないうち（読み込み中の枠が見えている間）に通ってしまう
    const streak = page.getByTestId("streak");
    await expect(streak).toHaveText("12日連続");
    await expect(streak).toBeVisible();
    await expectFullPage(page, `home-${theme}-mobile.png`);

    await python.click();
    await expect(start(page)).toBeEnabled();
    await expectFullPage(page, `setup-${theme}-mobile.png`);

    await start(page).click();
    await expect(page.getByText("1 / 10", { exact: true })).toBeVisible();
    await answerThree(page);
    await expectFullPage(page, `solve-${theme}-mobile.png`);

    await answerRest(page);
    await expect(
      page.getByRole("heading", { name: "Python を解き終わりました" }),
    ).toBeVisible();
    await expectFullPage(page, `result-${theme}-mobile.png`);
  });
}
