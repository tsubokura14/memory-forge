import type { Locator, Page } from "@playwright/test";
import {
  expect,
  expectBarStays,
  expectFullPage,
  expectSceneHeight,
  expectScrollY,
  menuButton,
  openMenu,
  scrollTo,
  test,
} from "./fixtures";
import { countAnswers, insertAnswers, resetQuestions } from "./questions";
import {
  answer,
  answerUnselected,
  button,
  choice,
  decorators,
  failActions,
  flag,
  missedRows,
  next,
  openSetup,
  segment,
  start,
  startDecorators,
  topicQuestions,
  unflag,
} from "./study";
import { SIGNED_IN_STATE } from "./test-user";

test.use({ storageState: SIGNED_IN_STATE });

// 絵の真ん中の丸の中の、得点の文字
function score(page: Page) {
  return page.getByRole("banner").getByTestId("score");
}

// 得点の文字が、絵の丸（src/components/scene/art/ の result）からはみ出していないこと。絵の幅で丸の大きさが変わるので、いちばん狭い幅でも見る
async function expectScoreInDisc(page: Page) {
  const desktop = page.viewportSize()!;
  for (const width of [320, 390, 640, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const { farthest, radius } = await score(page).evaluate((e) => {
      const art = e.closest("header")!.getBoundingClientRect();
      const center = { x: art.width / 2, y: art.height * 0.6 };
      const corners = [...e.querySelectorAll("span")].flatMap((span) => {
        const box = span.getBoundingClientRect();
        return [box.left, box.right].flatMap((x) =>
          [box.top, box.bottom].map((y) =>
            Math.hypot(x - center.x, y - center.y),
          ),
        );
      });
      return {
        farthest: Math.max(...corners),
        radius: (art.width * 58) / 390,
      };
    });
    expect(farthest, `幅 ${width}`).toBeLessThan(radius);
  }
  await page.setViewportSize(desktop);
}

test("result-default：解き終わりの結果。絵の丸に得点を出し、紙に正答率と数、Topic ごとの正解の数を出す", async ({
  page,
}) => {
  // 正解はどれも C。d4 は前に正解した記録があり、今回間違えるので、線の黄色になる
  await openSetup(page, [
    ...topicQuestions("Decorators", 5),
    ...topicQuestions("Generators", 3),
    ...topicQuestions("Async", 2),
  ]);
  await insertAnswers([{ questionId: "dec4", correct: true }]);
  await start(page).click();
  await expect(page.getByText("1 / 10", { exact: true })).toBeVisible();
  // Decorators 3/4（dec5 は印を付けて飛ばす）・Generators 2/3・Async 1/2（最後は何も選ばない）
  for (const letter of ["C", "C", "C", "A"]) {
    await answer(page, letter);
    await next(page);
  }
  await flag(page);
  await button(page, "飛ばす").click();
  await expect(page.getByText("6 / 10", { exact: true })).toBeVisible();
  for (const letter of ["C", "C", "A", "C"]) {
    await answer(page, letter);
    await next(page);
  }
  await answerUnselected(page);
  await next(page);

  await expect(
    page.getByRole("heading", { level: 1, name: "Python を解き終わりました" }),
  ).toBeVisible();
  await expect(score(page)).toHaveText("6 / 9問 正解");
  const main = page.getByRole("main");
  await expect(main).toContainText("正答率 67%");
  await expect(main).toContainText("3 不正解");
  await expect(main).toContainText("1 不備は数えない");
  await expect(main).toContainText("Decorators3/4");
  await expect(page.getByRole("link", { name: "ホームへ戻る" })).toBeVisible();
  // 間違えた問題は、何も選ばなかった問題も解いた順に並べ、印を付けた dec5 は入れない
  await expect(missedRows(page)).toHaveText([
    /Decorators$/,
    /Generators$/,
    /Async$/,
  ]);
  await expect(button(page, "間違えた問題を解き直す")).toBeVisible();
  await expect(button(page, "もう一度解く")).toHaveCount(0);
  await expectFullPage(page, "result-default.png");

  await page.setViewportSize({ width: 390, height: 844 });
  await expectFullPage(page, "result-default-mobile.png");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expectFullPage(page, "result-default-dark-mobile.png");

  // スマホの幅で送ると、絵は低くならず、メニューごと上へ流れる
  await page.setViewportSize({ width: 390, height: 400 });
  await scrollTo(page, 320);
  await expectScrollY(page, 320);
  await expect(page.getByRole("banner")).not.toBeInViewport();

  // 「←」は置かず、メニューだけを出す
  await expect(page.getByRole("banner").getByRole("link")).toHaveCount(0);
  await openMenu(page);
});

test("長い科目の名前は、スマホの幅では2行までで切り、広い幅では全部出す", async ({
  page,
}) => {
  const name =
    "AWS Certified Solutions Architect Associate の模擬試験と、間違えやすい問題のまとめ";
  const [id] = await resetQuestions([
    { name, questions: topicQuestions("Basics", 1) },
  ]);
  await page.goto(`/subjects/${id}`);
  await start(page).click();
  await answer(page, "C");
  await next(page);
  const heading = page.getByRole("heading", {
    level: 1,
    name: `${name} を解き終わりました`,
  });
  await expect(heading).toBeVisible();
  const lines = () =>
    heading.evaluate((e) => {
      const lineHeight = parseFloat(getComputedStyle(e).lineHeight);
      return {
        shown: Math.round(e.clientHeight / lineHeight),
        all: Math.round(e.scrollHeight / lineHeight),
      };
    });
  const wide = await lines();
  expect(wide.shown).toBeGreaterThan(2);
  expect(wide.all).toBe(wide.shown);

  await page.setViewportSize({ width: 390, height: 844 });
  const narrow = await lines();
  expect(narrow.shown).toBe(2);
  expect(narrow.all).toBeGreaterThan(2);
  // 得点に重ならない
  const box = (await heading.boundingBox())!;
  expect(box.y + box.height).toBeLessThan((await score(page).boundingBox())!.y);
});

test("result-perfect：全部正解すると、間違えた問題の一覧を出さず、「もう一度解く」を出す。押すと選び方の残った Setup に戻り、答えた分が具合に入る", async ({
  page,
}) => {
  await openSetup(page, [
    ...topicQuestions("Decorators", 3),
    ...topicQuestions("Generators", 1),
  ]);
  await page.getByRole("radio", { name: "Decorators" }).click();
  await start(page).click();
  for (let i = 0; i < 3; i++) {
    await answer(page, "C");
    await page
      .getByRole("button", { name: /^(次の問題へ|結果を見る)/ })
      .click();
  }
  await expect(page.getByText("解き終わりました")).toBeVisible();
  await expect(page.getByText("間違えた問題", { exact: true })).toHaveCount(0);
  await expect(button(page, "もう一度解く")).toBeVisible();
  await expect(button(page, "間違えた問題を解き直す")).toHaveCount(0);
  // 0のものは出さない
  const main = page.getByRole("main");
  await expect(main).toContainText("正答率 100%");
  await expect(main).not.toContainText("不正解");
  await expect(main).not.toContainText("不備");
  await expectFullPage(page, "result-perfect.png");

  await button(page, "もう一度解く").click();
  await expect(page.getByRole("radio", { name: "Decorators" })).toBeChecked();
  await expect(start(page)).toHaveText("3問を解きはじめる");
  await expect(
    page.getByRole("radio", { name: "Decorators" }),
  ).toHaveAccessibleName("Decorators 正解 3 不正解 0 まだ 0 100%");
});

test("result-many：間違えた問題が多いと、一覧の行が続く", async ({ page }) => {
  // 20問を答えて進むので、ふつうの上限（30秒）では足りない
  test.setTimeout(90_000);
  await openSetup(page, [
    ...topicQuestions("Decorators", 10),
    ...topicQuestions("Generators", 10),
  ]);
  await segment(page, "問題数", "すべて").click();
  await page.getByRole("radio", { name: "20問", exact: true }).click();
  await start(page).click();
  for (let i = 1; i <= 20; i++) {
    await answerUnselected(page);
    await next(page);
    if (i < 20)
      await expect(
        page.getByText(`${i + 1} / 20`, { exact: true }),
      ).toBeVisible();
  }
  await expect(missedRows(page)).toHaveCount(20);
  await expect(score(page)).toHaveText("0 / 20問 正解");
  await expectScoreInDisc(page);
  // 最後に押したところに指が残り、一覧の行に地が付くので、外してから撮る
  await page.mouse.move(0, 0);
  await expectFullPage(page, "result-many.png");
});

// 4問目（k3f9a2）を A で間違え、5問目（p81xq0）を何も選ばずに答え合わせし、残りは正解して Result まで進める
async function toResultWithMissed(page: Page) {
  // CI ではここまでで25秒ほどかかり、ふつうの上限（30秒）に近いので、使うテストの上限を延ばす（先に延ばしたテストは縮めない）
  test.setTimeout(Math.max(test.info().timeout, 60_000));
  await startDecorators(page);
  for (const letters of [["A"], ["A"], ["A"], ["A"]]) {
    await answer(page, ...letters);
    await next(page);
  }
  await answerUnselected(page);
  await next(page);
  for (const letters of [["B"], ["A"], ["A"], ["A"], ["B"]]) {
    await answer(page, ...letters);
    await page
      .getByRole("button", { name: /^(次の問題へ|結果を見る)/ })
      .click();
  }
  await expect(page.getByText("解き終わりました")).toBeVisible();
}

test("solve-review：間違えた問題の行を押すと、答えたあとの見た目で見直せ、記録は増えない。「結果に戻る」で Result に戻る", async ({
  page,
}) => {
  await toResultWithMissed(page);
  const before = await countAnswers();
  await missedRows(page).first().click();
  await expect(page.getByText("不正解。答えは B")).toBeVisible();
  await expect(choice(page, "A")).toHaveAccessibleName(/選んだ答え・不正解/);
  await expect(choice(page, "B")).toHaveAccessibleName(/正解/);
  await expect(button(page, "不備")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^次の問題へ/ })).toHaveCount(
    0,
  );
  await expectFullPage(page, "solve-review.png");
  const desktop = page.viewportSize()!;
  await page.setViewportSize({ width: 390, height: 844 });
  await expectFullPage(page, "solve-review-mobile.png");
  await page.setViewportSize(desktop);

  await button(page, "解説を見る").click();
  await expect(
    page.getByText("functools.wraps", { exact: false }).first(),
  ).toBeVisible();
  await expect(page.getByText("覚え方", { exact: true })).toBeVisible();
  await button(page, "問題に戻る").click();
  await page.getByRole("button", { name: "結果に戻る" }).click();
  await expect(page.getByText("解き終わりました")).toBeVisible();
  await expect(missedRows(page)).toHaveCount(2);
  expect(await countAnswers()).toBe(before);
});

test("見直しでも、「解説を見る」と「問題に戻る」を切り替えると、それぞれの読んでいた場所に戻る。解説と、戻った結果は、一番上から出す", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 400 });
  await openSetup(page, [decorators[3]]);
  await start(page).click();
  await answer(page, "A");
  await next(page);
  await missedRows(page).first().click();
  await expect(button(page, "結果に戻る")).toBeVisible();
  await expectScrollY(page, 0);
  await scrollTo(page, 200);
  await button(page, "解説を見る").click();
  await expectScrollY(page, 0);
  await scrollTo(page, 120);
  await button(page, "問題に戻る").click();
  await expectScrollY(page, 200);
  await button(page, "解説を見る").click();
  await expectScrollY(page, 120);

  // Result も、見直しで送った位置を引き継がずに、一番上から出す
  await button(page, "結果に戻る").click();
  await expect(missedRows(page)).toHaveCount(1);
  await expectScrollY(page, 0);
});

// スマホの幅では、送ると絵が低くなって bar（絵の上のもの）が残り、戻すと元の高さになる。広い幅では絵が動かない
async function expectSceneShrinks(page: Page, bar: Locator[]) {
  await page.setViewportSize({ width: 390, height: 400 });
  await scrollTo(page, 0);
  await expectSceneHeight(page, 130);
  await scrollTo(page, 200);
  await expectSceneHeight(page, 88);
  for (const item of bar) await expect(item).toBeInViewport({ ratio: 1 });
  await scrollTo(page, 0);
  await expectSceneHeight(page, 130);

  await page.setViewportSize({ width: 1280, height: 400 });
  await expectBarStays(page, 200);
  await expectSceneHeight(page, 400);
  for (const item of bar) await expect(item).toBeInViewport({ ratio: 1 });
}

test("スマホの幅で送ると、解く・見直しの絵が低くなり、「やめる」と数、「結果に戻る」は残る。広い幅では絵が動かない", async ({
  page,
}) => {
  await openSetup(page, [decorators[3]]);
  await start(page).click();
  const number = page.getByText("1 / 1", { exact: true });
  await expect(number).toBeVisible();
  await expectSceneShrinks(page, [
    button(page, "やめる"),
    page.getByLabel("正解の数", { exact: true }),
    page.getByLabel("不正解の数", { exact: true }),
    number,
  ]);
  await expect(menuButton(page)).toHaveCount(0);

  await answer(page, "A");
  await next(page);
  await missedRows(page).first().click();
  await expect(button(page, "結果に戻る")).toBeVisible();
  await expectSceneShrinks(page, [button(page, "結果に戻る")]);
  await expect(menuButton(page)).toHaveCount(0);
});

// 絵の道の上のしるし。種類を、解いた順に見る
async function expectMarks(page: Page, kinds: ("correct" | "incorrect")[]) {
  await expect
    .poll(() =>
      page
        .getByTestId("trail-mark")
        .evaluateAll((marks) =>
          marks.map((mark) => mark.getAttribute("data-kind")),
        ),
    )
    .toEqual(kinds);
}

// 今いる場所の絵（一晩の旅では月）の、横の位置
async function hereX(page: Page) {
  return (await page.getByTestId("trail-here").boundingBox())!.x;
}

test("絵の道のしるしと月は、答え合わせでは動かず、次へ進むと増える。不備にして答えた問題は答えの正解・不正解、飛ばした問題はしるしなし。解き直しでは、その回の分だけになる", async ({
  page,
}) => {
  await openSetup(page, topicQuestions("Decorators", 5));
  await start(page).click();
  await expect(page.getByText("1 / 5", { exact: true })).toBeVisible();
  await expectMarks(page, []);
  const first = await hereX(page);
  await answer(page, "C");
  await expectMarks(page, []);
  expect(await hereX(page)).toBe(first);
  await next(page);
  await expect(page.getByText("2 / 5", { exact: true })).toBeVisible();
  await expectMarks(page, ["correct"]);
  const second = await hereX(page);
  expect(second).toBeGreaterThan(first);

  await answer(page, "A");
  await flag(page);
  await next(page);
  await expect(page.getByText("3 / 5", { exact: true })).toBeVisible();
  await expectMarks(page, ["correct", "incorrect"]);
  const third = await hereX(page);

  await flag(page);
  await button(page, "飛ばす").click();
  await expect(page.getByText("4 / 5", { exact: true })).toBeVisible();
  await expectMarks(page, ["correct", "incorrect"]);
  expect(await hereX(page)).toBeGreaterThan(third);

  for (let i = 0; i < 2; i++) {
    await answer(page, "A");
    await next(page);
  }
  await button(page, "間違えた問題を解き直す").click();
  await expect(page.getByText("1 / 2", { exact: true })).toBeVisible();
  await expectMarks(page, []);
  await answer(page, "C");
  await next(page);
  await expect(page.getByText("2 / 2", { exact: true })).toBeVisible();
  await expectMarks(page, ["correct"]);
});

test("solve-review-unselected：選ばずに答え合わせした問題の見直しは、正解にだけ色を付け、「不正解。答えは A, B」を出す", async ({
  page,
}) => {
  await toResultWithMissed(page);
  await missedRows(page).nth(1).click();
  await expect(page.getByText("不正解。答えは A, B")).toBeVisible();
  await expect(choice(page, "A")).toHaveAccessibleName(/ 正解$/);
  await expect(choice(page, "C")).toHaveAccessibleName(/速くなる。$/);
  await expectFullPage(page, "solve-review-unselected.png");
});

test("solve-retry：「間違えた問題を解き直す」で、一覧の問題だけを同じ順に解き、記録し、その回の Result でまた解き直せる。全部正解すると「もう一度解く」で選び方の残った Setup に戻る", async ({
  page,
}) => {
  // 10問を解いて Result に移ってから、解き直しを2回するので、ふつうの上限（30秒）では足りない
  test.setTimeout(90_000);
  await toResultWithMissed(page);
  const before = await countAnswers();
  await button(page, "間違えた問題を解き直す").click();
  await expect(page.getByText("1 / 2", { exact: true })).toBeVisible();
  await expect(page.getByText("k3f9a2", { exact: true })).toBeVisible();
  await expectFullPage(page, "solve-retry.png");

  // k3f9a2 は正解し、p81xq0 はまた何も選ばずに答え合わせする
  await answer(page, "B");
  await next(page);
  await expect(page.getByText("2 / 2", { exact: true })).toBeVisible();
  await answerUnselected(page);
  await page.getByRole("button", { name: /^結果を見る/ }).click();
  await expect(page.getByText("解き終わりました")).toBeVisible();
  expect(await countAnswers()).toBe(before + 2);
  await expect(score(page)).toHaveText("1 / 2問 正解");
  await expect(missedRows(page)).toHaveCount(1);

  // その回の間違えた問題で、また解き直せる
  await button(page, "間違えた問題を解き直す").click();
  await expect(page.getByText("1 / 1", { exact: true })).toBeVisible();
  await answer(page, "A", "B");
  await page.getByRole("button", { name: /^結果を見る/ }).click();
  await expect(page.getByText("解き終わりました")).toBeVisible();
  await expect(missedRows(page)).toHaveCount(0);
  await button(page, "もう一度解く").click();
  await expect(page.getByRole("radio", { name: "Decorators" })).toBeChecked();
});

test("解き直しの回をやめると、選び方の残った Setup に戻る", async ({
  page,
}) => {
  await toResultWithMissed(page);
  await button(page, "間違えた問題を解き直す").click();
  await expect(page.getByText("1 / 2", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "やめる" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "やめる" })
    .click();
  await expect(page.getByRole("radio", { name: "Decorators" })).toBeChecked();
});

test("解き直しの問題を読めなかったら、Result のまま帯を出す", async ({
  page,
}) => {
  await toResultWithMissed(page);
  await failActions(page);
  await button(page, "間違えた問題を解き直す").click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    /問題を読み込めませんでした。/,
  );
  await expect(missedRows(page)).toHaveCount(2);
});

test("result-all-flagged：全部の問題に印を付けて飛ばすと、最後は Result に移り、数える問題がない表示になる", async ({
  page,
}) => {
  await openSetup(page, topicQuestions("Decorators", 3));
  await start(page).click();
  for (const n of [2, 3]) {
    await flag(page);
    await button(page, "飛ばす").click();
    await expect(page.getByText(`${n} / 3`, { exact: true })).toBeVisible();
  }
  await flag(page);
  await button(page, "飛ばす").click();
  await expect(score(page)).toHaveText("— 数える問題なし");
  const main = page.getByRole("main");
  await expect(main).toContainText("正答率 —");
  await expect(main).toContainText("3 不備は数えない");
  await expect(main).toContainText(
    "すべて不備だったので、数える問題がありませんでした。",
  );
  await expect(main).not.toContainText("不正解");
  await expect(page.getByText("Topic ごと")).toHaveCount(0);
  await expect(page.getByText("間違えた問題", { exact: true })).toHaveCount(0);
  await expect(button(page, "もう一度解く")).toBeVisible();
  await expectScoreInDisc(page);
  await expectFullPage(page, "result-all-flagged.png");
  await page.setViewportSize({ width: 390, height: 844 });
  await expectFullPage(page, "result-all-flagged-mobile.png");
});

test("答えたあとに不備にした問題は、Result で不備に数え、得点に入れない", async ({
  page,
}) => {
  await openSetup(page, topicQuestions("Decorators", 1));
  await start(page).click();
  await answer(page, "C");
  await flag(page);
  await page.getByRole("button", { name: /^結果を見る/ }).click();
  await expect(score(page)).toHaveText("— 数える問題なし");
});

test("選ばずに答え合わせしたあとに不備にすると、記録と上の数は残り、Result では不備に数える", async ({
  page,
}) => {
  await openSetup(page, topicQuestions("Decorators", 1));
  await start(page).click();
  await answerUnselected(page);
  await flag(page);
  await expect(page.getByLabel("不正解の数", { exact: true })).toHaveText("1");
  expect(await countAnswers()).toBe(1);
  await next(page);
  await expect(score(page)).toHaveText("— 数える問題なし");
});

test("旗を付けて取りやめた不正解の問題は、付けなかったときと同じく、不正解と間違えた問題の一覧に入る", async ({
  page,
}) => {
  await openSetup(page, topicQuestions("Decorators", 1));
  await start(page).click();
  await flag(page);
  await answer(page, "A");
  await unflag(page);
  await next(page);
  await expect(score(page)).toHaveText("0 / 1問 正解");
  await expect(page.getByRole("main")).toContainText("1 不正解");
  await expect(page.getByRole("main")).not.toContainText("不備");
  await expect(missedRows(page)).toHaveCount(1);
});
