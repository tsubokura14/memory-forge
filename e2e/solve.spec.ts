import type { Page } from "@playwright/test";
import {
  expect,
  expectFullPage,
  expectScrollY,
  isServerAction,
  pressBack,
  scrollTo,
  test,
} from "./fixtures";
import { countAnswers, testQuestion } from "./questions";
import {
  answer,
  answerUnselected,
  button,
  choice,
  decorators,
  failActions,
  fence,
  flag,
  next,
  openSetup,
  segment,
  start,
  startDecorators,
  unflag,
} from "./study";
import { SIGNED_IN_STATE } from "./test-user";

test.use({ storageState: SIGNED_IN_STATE });

test("単一選択は、選び直すと前の選択が外れる", async ({ page }) => {
  await startDecorators(page);
  await choice(page, "A").click();
  await choice(page, "B").click();
  await expect(choice(page, "A")).toHaveAttribute("aria-pressed", "false");
  await expect(choice(page, "B")).toHaveAttribute("aria-pressed", "true");
});

test("答えるたびに数と番号が進み、正解・不正解の帯と、解説への切り替えが出る。選んだ答えと正解は読み上げの名前で伝える", async ({
  page,
}) => {
  await startDecorators(page);
  await answer(page, "A");
  await expect(page.getByText("正解", { exact: true })).toBeVisible();
  await next(page);
  await answer(page, "A");
  await next(page);
  await answer(page, "B");
  await expect(page.getByText("不正解。答えは A")).toBeVisible();
  await next(page);

  await expect(page.getByText("4 / 10", { exact: true })).toBeVisible();
  await expect(page.getByLabel("正解の数", { exact: true })).toHaveText("2");
  await expect(page.getByLabel("不正解の数", { exact: true })).toHaveText("1");
  await choice(page, "B").click();
  await expectFullPage(page, "solve-question.png");
  // 送って絵が低くなったところ
  const desktop = page.viewportSize()!;
  await page.setViewportSize({ width: 390, height: 640 });
  await scrollTo(page, 160);
  await expectScrollY(page, 160);
  await expect(page).toHaveScreenshot("solve-question-scrolled-mobile.png");
  await page.setViewportSize(desktop);

  // 単一選択で選び直してから答える
  await choice(page, "A").click();
  await button(page, "答え合わせする").click();
  await expect(page.getByText("不正解。答えは B")).toBeVisible();
  // 答えたあとの状態は、右端に文字を出さず、読み上げの名前で伝える
  await expect(page.getByText("missed")).toHaveCount(0);
  await expect(choice(page, "A")).toHaveAccessibleName(/選んだ答え・不正解$/);
  await expect(choice(page, "B")).toHaveAccessibleName(/ 正解$/);
  await expectFullPage(page, "solve-answered.png");
  await page.setViewportSize({ width: 390, height: 844 });
  await expectFullPage(page, "solve-answered-mobile.png");
  await page.setViewportSize(desktop);

  await button(page, "解説を見る").click();
  await expect(page.getByText("解説", { exact: true })).toBeVisible();
  // 解説はすべての書き方で出す（強調とコールアウト）
  await expect(
    page.locator("strong").filter({ hasText: "置き換わる" }),
  ).toBeVisible();
  await expect(page.getByText("覚え方", { exact: true })).toBeVisible();
  await expectFullPage(page, "solve-explanation.png");
  await button(page, "問題に戻る").click();
  await expect(page.getByText("不正解。答えは B")).toBeVisible();
  await next(page);

  // 複数選択は、当てはまるものをいくつでも選ぶ。部分点はない
  await expect(
    page.getByText("当てはまるものをすべて選んでください"),
  ).toBeVisible();
  await choice(page, "A").click();
  await choice(page, "C").click();
  await expect(choice(page, "A")).toHaveAttribute("aria-pressed", "true");
  await expect(choice(page, "C")).toHaveAttribute("aria-pressed", "true");
  await expectFullPage(page, "solve-multiple.png");
  await button(page, "答え合わせする").click();
  await expect(page.getByText("不正解。答えは A, B")).toBeVisible();
  await expect(choice(page, "A")).toHaveAccessibleName(/選んだ答え・正解$/);
  await expect(choice(page, "B")).toHaveAccessibleName(/ 正解$/);
  await expect(choice(page, "C")).toHaveAccessibleName(/選んだ答え・不正解$/);
  await expect(choice(page, "D")).toHaveAccessibleName(/ならない。$/);
  await expectFullPage(page, "solve-answered-multiple.png");
  await next(page);

  await choice(page, "B").click();
  await expectFullPage(page, "solve-code-choices.png");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expectFullPage(page, "solve-code-choices-dark.png");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.setViewportSize({ width: 390, height: 844 });
  await expectFullPage(page, "solve-code-choices-mobile.png");
  await page.setViewportSize(desktop);
  await choice(page, "D").click();
  await button(page, "答え合わせする").click();
  await expect(page.getByText("不正解。答えは B")).toBeVisible();
  await expectFullPage(page, "solve-answered-code-choices.png");
});

// 4問を答えて（3問正解・1問不正解）、何も選んでいない5問目（p81xq0）まで進める
async function toFifth(page: Page) {
  await startDecorators(page);
  for (let i = 1; i <= 4; i++) {
    await answer(page, "A");
    await next(page);
  }
  await expect(page.getByText("5 / 10", { exact: true })).toBeVisible();
}

test("solve-unselected：何も選ばずに答え合わせすると確認を出し、「選択に戻る」では何も記録せず、「答え合わせする」で不正解として記録して答えを見せる", async ({
  page,
}) => {
  await toFifth(page);
  const desktop = page.viewportSize()!;
  const mobile = { width: 390, height: 844 };
  const dialog = page.getByRole("dialog");
  const wrong = page.getByLabel("不正解の数", { exact: true });
  await expectFullPage(page, "solve-unselected.png");
  await page.setViewportSize(mobile);
  await expectFullPage(page, "solve-unselected-mobile.png");
  await page.setViewportSize(desktop);

  await button(page, "答え合わせする").click();
  await expect(dialog).toContainText("選ばずに答え合わせしますか？");
  await expect(
    dialog.getByRole("button", { name: "選択に戻る" }),
  ).toBeFocused();
  await expectFullPage(page, "solve-confirm-unselected.png");
  await page.setViewportSize(mobile);
  await expectFullPage(page, "solve-confirm-unselected-mobile.png");
  await page.setViewportSize(desktop);

  await dialog.getByRole("button", { name: "選択に戻る" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("5 / 10", { exact: true })).toBeVisible();
  await expect(button(page, "答え合わせする")).toBeEnabled();
  await expect(wrong).toHaveText("1");
  expect(await countAnswers()).toBe(4);

  await answerUnselected(page);
  await expect(dialog).toBeHidden();
  await expect(page.getByText("不正解。答えは A, B")).toBeVisible();
  await expect(page.getByText("5 / 10", { exact: true })).toBeVisible();
  await expect(wrong).toHaveText("2");
  expect(await countAnswers()).toBe(5);
  // 正解だけを伝え、どの選択肢にも「選んだ答え」を付けない
  await expect(choice(page, "A")).toHaveAccessibleName(/ 正解$/);
  await expect(choice(page, "B")).toHaveAccessibleName(/ 正解$/);
  await expect(choice(page, "C")).toHaveAccessibleName(/速くなる。$/);
  await expectFullPage(page, "solve-answered-unselected.png");

  await button(page, "解説を見る").click();
  await expect(page.getByText("解説", { exact: true })).toBeVisible();
  await button(page, "問題に戻る").click();
  await next(page);
  await expect(page.getByText("6 / 10", { exact: true })).toBeVisible();
});

test("選ばずに答え合わせの確認は、Esc でも外側を押しても、答える前に戻る", async ({
  page,
}) => {
  await startDecorators(page);
  const dialog = page.getByRole("dialog");
  const behind = (await choice(page, "A").boundingBox())!;
  await button(page, "答え合わせする").click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();

  await button(page, "答え合わせする").click();
  await expect(dialog).toBeVisible();
  await page.mouse.click(behind.x + 20, behind.y + behind.height / 2);
  await expect(dialog).toBeHidden();
  await expect(choice(page, "A")).toHaveAttribute("aria-pressed", "false");
  await expect(button(page, "答え合わせする")).toBeEnabled();
  expect(await countAnswers()).toBe(0);
});

test("solve-last：最後の問題に答えると、「次の問題へ」の代わりに「結果を見る」を出す", async ({
  page,
}) => {
  // 9問を答えて進むので、ふつうの上限（30秒）では足りない
  test.setTimeout(60_000);
  await startDecorators(page);
  for (let i = 1; i <= 9; i++) {
    await answerUnselected(page);
    await next(page);
  }
  await answer(page, "B");
  await expect(page.getByRole("button", { name: /^次の問題へ/ })).toHaveCount(
    0,
  );
  await expectFullPage(page, "solve-last.png");
});

test("solve-many：問題が多いと、37 / 100 のように出す", async ({ page }) => {
  // 36問を答えて進むので、ふつうの上限（30秒）では足りない
  test.setTimeout(90_000);
  await openSetup(
    page,
    Array.from({ length: 100 }, (_, i) =>
      i === 36 ? { ...decorators[3], id: "many37" } : testQuestion(`n${i + 1}`),
    ),
  );
  await segment(page, "問題数", "すべて").click();
  await start(page).click();
  for (let i = 1; i <= 36; i++) {
    await answerUnselected(page);
    await next(page);
    await expect(
      page.getByText(`${i + 1} / 100`, { exact: true }),
    ).toBeVisible();
  }
  await choice(page, "B").click();
  await expectFullPage(page, "solve-many.png");
});

test("solve-loading：問題を受け取るまで、点滅する枠を出す", async ({
  page,
}) => {
  await openSetup(page, decorators);
  // 返事を返さずに止めて、読み込み中の画面を撮る
  await page.route(/\/subjects\/\d+$/, async (route) => {
    if (!isServerAction(route.request())) await route.continue();
  });
  await start(page).click();
  await expect(page.getByTestId("solve-loading")).toBeVisible();
  await expect(page.getByRole("button", { name: "やめる" })).toBeDisabled();
  await expectFullPage(page, "solve-loading.png");
});

// 3問を答えて（2問正解・1問不正解）、何も選んでいない4問目（k3f9a2）まで進める
async function toFourthUnselected(page: Page, questions = decorators) {
  await startDecorators(page, questions);
  await answer(page, "A");
  await next(page);
  await answer(page, "A");
  await next(page);
  await answer(page, "B");
  await next(page);
  await expect(page.getByText("4 / 10", { exact: true })).toBeVisible();
}

// 4問目で B を選んだところまで進める（solve-error と solve-quit の画像の状態）
async function toFourth(page: Page, questions = decorators) {
  await toFourthUnselected(page, questions);
  await choice(page, "B").click();
}

test("solve-no-language：言語の名前のないコードは、色を付けずに行番号だけ付ける", async ({
  page,
}) => {
  const questions = decorators.map((q) =>
    q.id === "k3f9a2"
      ? { ...q, text: q.text.replace(`${fence}python`, fence) }
      : q,
  );
  await toFourth(page, questions);
  await expectFullPage(page, "solve-no-language.png");
});

function saveError(page: Page) {
  return page.getByRole("main").getByRole("alert");
}

test("solve-error：答えを保存できなかったら、数を進めずに帯と「もう一度保存する」を出し、押すと答え合わせする", async ({
  page,
}) => {
  await toFourth(page);
  await failActions(page);
  await button(page, "答え合わせする").click();
  await expect(saveError(page)).toHaveText(/答えを保存できませんでした。/);
  await expect(page.getByLabel("正解の数", { exact: true })).toHaveText("2");
  await expect(page.getByLabel("不正解の数", { exact: true })).toHaveText("1");
  await expect(choice(page, "B")).toHaveAttribute("aria-pressed", "true");
  await expectFullPage(page, "solve-error.png");

  await page.unrouteAll();
  await button(page, "もう一度保存する").click();
  await expect(page.getByText("正解", { exact: true })).toBeVisible();
  await expect(saveError(page)).toHaveCount(0);
  await expect(page.getByLabel("正解の数", { exact: true })).toHaveText("3");
});

// 1問目で、何も選ばない答えを保存できなかったところまで進める
async function failUnselected(page: Page) {
  await startDecorators(page);
  await failActions(page);
  await button(page, "答え合わせする").click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "答え合わせする" })
    .click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(saveError(page)).toHaveText(/答えを保存できませんでした。/);
  await expect(page.getByLabel("不正解の数", { exact: true })).toHaveText("0");
  await page.unrouteAll();
}

test("選ばない答えを保存できなかったら、確認を閉じて帯を出し、「もう一度保存する」は確認を出さずに選ばない答えのまま送り直す", async ({
  page,
}) => {
  await failUnselected(page);
  await button(page, "もう一度保存する").click();
  await expect(page.getByText("不正解。答えは A")).toBeVisible();
  await expect(page.getByLabel("不正解の数", { exact: true })).toHaveText("1");
  await expect(page.getByText("答えを保存できませんでした。")).toHaveCount(0);
});

test("選ばない答えを保存できなかったあとに、選んで「答え合わせする」を押すと、選んだ答えで送る", async ({
  page,
}) => {
  await failUnselected(page);
  await answer(page, "A");
  await expect(page.getByText("正解", { exact: true })).toBeVisible();
  await expect(page.getByLabel("正解の数", { exact: true })).toHaveText("1");
  await expect(page.getByLabel("不正解の数", { exact: true })).toHaveText("0");
  await expect(page.getByText("答えを保存できませんでした。")).toHaveCount(0);
});

test("solve-flagged：答える前に不備を押すと、進まずに旗が付いて「飛ばす」が出て、選んだ答えを残したまま何度でも付け外しできる。「飛ばす」は、確認を出さず、記録せずに次へ進む", async ({
  page,
}) => {
  await toFourthUnselected(page);
  await expect(button(page, "飛ばす")).toHaveCount(0);
  await flag(page);
  await expect(button(page, "飛ばす")).toBeVisible();
  await expect(page.getByText("4 / 10", { exact: true })).toBeVisible();
  await expectFullPage(page, "solve-flagged.png");
  const desktop = page.viewportSize()!;
  await page.setViewportSize({ width: 390, height: 844 });
  await expectFullPage(page, "solve-flagged-mobile.png");
  await page.setViewportSize(desktop);

  await choice(page, "B").click();
  await unflag(page);
  await expect(button(page, "飛ばす")).toHaveCount(0);
  await expect(choice(page, "B")).toHaveAttribute("aria-pressed", "true");
  await flag(page);
  await expect(choice(page, "B")).toHaveAttribute("aria-pressed", "true");

  await button(page, "飛ばす").click();
  await expect(page.getByText("5 / 10", { exact: true })).toBeVisible();
  await expect(page.getByLabel("正解の数", { exact: true })).toHaveText("2");
  await expect(page.getByLabel("不正解の数", { exact: true })).toHaveText("1");
  expect(await countAnswers()).toBe(3);
  await expect(button(page, "不備")).toHaveAttribute("aria-pressed", "false");
  await expect(button(page, "飛ばす")).toHaveCount(0);
});

test("solve-answered-flagged：答えたあとは、解説を開いたまま旗を何度でも付け外しでき、記録と上の数は変わらず、次の問題では付いていない", async ({
  page,
}) => {
  await toFourthUnselected(page);
  await answer(page, "A");
  await button(page, "解説を見る").click();
  await flag(page);
  await unflag(page);
  await flag(page);
  await expect(page.getByText("解説", { exact: true })).toBeVisible();
  await expect(button(page, "飛ばす")).toHaveCount(0);
  await expect(page.getByLabel("正解の数", { exact: true })).toHaveText("2");
  await expect(page.getByLabel("不正解の数", { exact: true })).toHaveText("2");
  expect(await countAnswers()).toBe(4);
  await expectFullPage(page, "solve-answered-flagged.png");

  await next(page);
  await expect(page.getByText("5 / 10", { exact: true })).toBeVisible();
  await expect(button(page, "不備")).toHaveAttribute("aria-pressed", "false");
});

test("旗を付けたまま選ばずに答え合わせすると、同じ確認を出し、記録して数を増やし、旗は付いたまま", async ({
  page,
}) => {
  await startDecorators(page);
  await flag(page);
  await answerUnselected(page);
  await expect(page.getByLabel("不正解の数", { exact: true })).toHaveText("1");
  expect(await countAnswers()).toBe(1);
  await expect(button(page, "不備")).toHaveAttribute("aria-pressed", "true");
  await expect(button(page, "飛ばす")).toHaveCount(0);
});

// 読み込み直し、Setup を読み終えるのを待つ。流し込みの途中は、差し込む前と後の要素が一瞬2つある
async function reloadSetup(page: Page) {
  await page.reload();
  await expect(page.getByTestId("setup-loading")).toHaveCount(0);
  await expect(start(page)).toBeVisible();
}

test("旗は押した時点で保存し、読み込み直した Setup の数に出る。外して読み込み直すと出ない", async ({
  page,
}) => {
  const excluded = page.getByRole("main").getByText("不備は出題なし");
  await startDecorators(page);
  await flag(page);
  await unflag(page);
  await reloadSetup(page);
  await expect(excluded).toHaveCount(0);

  await start(page).click();
  await flag(page);
  await reloadSetup(page);
  await expect(excluded).toBeVisible();
});

test("solve-flag-error・solve-unflag-error：旗を付けられなかった・外せなかったら、旗を変えずに「不備」のすぐ下に帯を出し、「もう一度保存する」で失敗した操作をやり直す", async ({
  page,
}) => {
  await toFourthUnselected(page);
  await failActions(page);
  await button(page, "不備").click();
  await expect(saveError(page)).toHaveText(/不備にできませんでした。/);
  await expect(button(page, "不備")).toHaveAttribute("aria-pressed", "false");
  await expect(button(page, "飛ばす")).toHaveCount(0);
  await expectFullPage(page, "solve-flag-error.png");

  await page.unrouteAll();
  await button(page, "もう一度保存する").click();
  await expect(button(page, "不備")).toHaveAttribute("aria-pressed", "true");
  await expect(saveError(page)).toHaveCount(0);
  await expect(page.getByText("4 / 10", { exact: true })).toBeVisible();

  await failActions(page);
  await button(page, "不備").click();
  await expect(saveError(page)).toHaveText(/不備を取りやめられませんでした。/);
  await expect(button(page, "不備")).toHaveAttribute("aria-pressed", "true");
  await expect(button(page, "飛ばす")).toBeVisible();
  await expectFullPage(page, "solve-unflag-error.png");

  await page.unrouteAll();
  await button(page, "もう一度保存する").click();
  await expect(button(page, "不備")).toHaveAttribute("aria-pressed", "false");
  await expect(saveError(page)).toHaveCount(0);
});

test("solve-flag-error-explanation：解説を見ているときに旗を付けられなかったら、解説の上に帯を出し、次の問題に進むと消える", async ({
  page,
}) => {
  await toFourthUnselected(page);
  await answer(page, "A");
  await button(page, "解説を見る").click();
  await expect(page.getByText("解説", { exact: true })).toBeVisible();
  await failActions(page);
  await button(page, "不備").click();
  await expect(saveError(page)).toHaveText(/不備にできませんでした。/);
  await expectFullPage(page, "solve-flag-error-explanation.png");

  await page.unrouteAll();
  await next(page);
  await expect(page.getByText("5 / 10", { exact: true })).toBeVisible();
  await expect(saveError(page)).toHaveCount(0);
});

// 1問目で A を選び、答えと旗の両方を保存できなかったところまで進める
async function failBoth(page: Page) {
  await startDecorators(page);
  await choice(page, "A").click();
  await failActions(page);
  await button(page, "答え合わせする").click();
  await expect(answerError(page)).toBeVisible();
  await button(page, "不備").click();
  await expect(flagError(page)).toBeVisible();
  await expect(answerError(page)).toBeVisible();
  await page.unrouteAll();
}

function answerError(page: Page) {
  return saveError(page).filter({ hasText: "答えを保存できませんでした。" });
}

function flagError(page: Page) {
  return saveError(page).filter({ hasText: "不備にできませんでした。" });
}

test("答えと旗の両方を保存できなかったら帯を2つ出し、旗だけ通っても答えの帯は残り、「飛ばす」で次の問題に進むと消える", async ({
  page,
}) => {
  await failBoth(page);
  await flagError(page)
    .getByRole("button", { name: "もう一度保存する" })
    .click();
  await expect(button(page, "不備")).toHaveAttribute("aria-pressed", "true");
  await expect(flagError(page)).toHaveCount(0);
  await expect(answerError(page)).toBeVisible();

  await button(page, "飛ばす").click();
  await expect(page.getByText("2 / 10", { exact: true })).toBeVisible();
  await expect(saveError(page)).toHaveCount(0);
});

test("答えと旗の両方を保存できなかったあと、答えだけ通っても旗の帯は残る", async ({
  page,
}) => {
  await failBoth(page);
  await answerError(page)
    .getByRole("button", { name: "もう一度保存する" })
    .click();
  await expect(page.getByText("正解", { exact: true })).toBeVisible();
  await expect(answerError(page)).toHaveCount(0);
  await expect(flagError(page)).toBeVisible();
});

test("solve-quit：やめるで確かめのダイアログを出す。「続ける」と Esc は続け、「やめる」は選び方を残して Setup に戻る", async ({
  page,
}) => {
  await toFourth(page);
  const dialog = page.getByRole("dialog");
  await page.getByRole("button", { name: "やめる" }).click();
  await expect(dialog).toContainText("途中でやめますか？");
  await expect(dialog).toContainText("ここまでの答えは残ります。");
  await expectFullPage(page, "solve-quit.png");

  await dialog.getByRole("button", { name: "続ける" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("4 / 10", { exact: true })).toBeVisible();
  await expect(choice(page, "B")).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "やめる" }).click();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.getByText("4 / 10", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "やめる" }).click();
  await dialog.getByRole("button", { name: "やめる" }).click();
  await expect(page.getByRole("radio", { name: "Decorators" })).toBeChecked();
});

test("やめるの確かめは、外側を押すと閉じて後ろの選択肢は押されず、中を押しても中と外にまたがって引きずっても閉じない", async ({
  page,
}) => {
  await toFourth(page);
  const dialog = page.getByRole("dialog");
  await choice(page, "C").scrollIntoViewIfNeeded();
  const behind = (await choice(page, "C").boundingBox())!;
  // ダイアログの右の外で、選択肢 C の上
  const outside = {
    x: behind.x + behind.width - 20,
    y: behind.y + behind.height / 2,
  };
  await page.getByRole("button", { name: "やめる" }).click();
  await expect(dialog).toBeVisible();
  const box = (await dialog.boundingBox())!;
  expect(outside.x).toBeGreaterThan(box.x + box.width);
  // 部品の上ではない、ダイアログの内側の余白
  const inside = { x: box.x + 8, y: box.y + 8 };

  await page.mouse.click(inside.x, inside.y);
  await expect(dialog).toBeVisible();
  for (const [from, to] of [
    [inside, outside],
    [outside, inside],
  ]) {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y);
    await page.mouse.up();
    await expect(dialog).toBeVisible();
  }

  await page.mouse.click(outside.x, outside.y);
  await expect(dialog).toBeHidden();
  await expect(page.getByText("4 / 10", { exact: true })).toBeVisible();
  await expect(choice(page, "B")).toHaveAttribute("aria-pressed", "true");
  await expect(choice(page, "C")).toHaveAttribute("aria-pressed", "false");
});

// 高さの低いスマホの幅にし、問題も解説も、ページを送って読む長さにする
async function startLong(page: Page) {
  await page.setViewportSize({ width: 390, height: 400 });
  await openSetup(page, [
    decorators[3],
    { ...decorators[3], id: "long2" },
    { ...decorators[3], id: "long3" },
  ]);
  await start(page).click();
  await expect(page.getByText("1 / 3", { exact: true })).toBeVisible();
}

test("「解説を見る」と「問題に戻る」を切り替えると、それぞれの読んでいた場所に戻る。解説を初めて開いたときと、次の問題へ進んだあとは、問題も解説も一番上から出す", async ({
  page,
}) => {
  await startLong(page);
  await answer(page, "A");
  await scrollTo(page, 200);
  await button(page, "解説を見る").click();
  await expectScrollY(page, 0);
  await scrollTo(page, 120);
  await button(page, "問題に戻る").click();
  await expectScrollY(page, 200);
  await button(page, "解説を見る").click();
  await expectScrollY(page, 120);

  // 解説を見たまま進む
  await next(page);
  await expect(page.getByText("2 / 3", { exact: true })).toBeVisible();
  await expectScrollY(page, 0);
  await answer(page, "A");
  await button(page, "解説を見る").click();
  await expectScrollY(page, 0);

  // 問題を見たまま進む
  await button(page, "問題に戻る").click();
  await scrollTo(page, 200);
  await next(page);
  await expect(page.getByText("3 / 3", { exact: true })).toBeVisible();
  await expectScrollY(page, 0);
});

test("答え合わせ・旗の付け外し・保存のエラー・「戻る」で開いたダイアログを閉じることでは、読んでいる場所が動かない", async ({
  page,
}) => {
  await startLong(page);
  await choice(page, "A").click();
  await scrollTo(page, 200);
  await pressBack(page, { guarded: true });
  await button(page, "続ける").click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expectScrollY(page, 200);

  await failActions(page);
  await button(page, "答え合わせする").click();
  await expect(answerError(page)).toBeAttached();
  await expectScrollY(page, 200);
  await page.unrouteAll();
  await button(page, "答え合わせする").click();
  await expect(button(page, "解説を見る")).toBeVisible();
  await expectScrollY(page, 200);

  // 「不備」は一緒に送られるので、まだ見えている位置で押す
  await button(page, "解説を見る").click();
  await scrollTo(page, 20);
  await flag(page);
  await expectScrollY(page, 20);
  await failActions(page);
  await button(page, "不備").click();
  await expect(saveError(page)).toBeVisible();
  await expectScrollY(page, 20);
  await page.unrouteAll();
  await unflag(page);
  await expectScrollY(page, 20);
  await button(page, "問題に戻る").click();
  await expectScrollY(page, 200);
});
