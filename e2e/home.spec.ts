import type { Page } from "@playwright/test";
import {
  expect,
  expectBarStays,
  expectFullPage,
  expectSceneHeight,
  FIXED_NOW,
  menuButton,
  openMenu,
  scrollTo,
  test,
} from "./fixtures";
import {
  insertAnswers,
  resetQuestions,
  type TestQuestion,
  testQuestion,
} from "./questions";
import { signedInCookies } from "./session";
import { SIGNED_IN_STATE } from "./test-user";

// 最後の答えが正解・不正解の問題、まだ解いていない問題、印の付いた問題（正解の記録つき）を持つ Subject。
// insertAnswers はファイルの ID で問題を探すので、ID の頭に Subject ごとの prefix を付けて重ならないようにする
function subjectWith(
  name: string,
  prefix: string,
  counts: { correct: number; wrong: number; new: number; flagged?: number },
) {
  const questions: TestQuestion[] = [];
  const answers: { questionId: string; correct: boolean }[] = [];
  const add = (kind: string, n: number, answer?: boolean, flagged = false) => {
    for (let i = 0; i < n; i++) {
      const id = `${prefix}-${kind}${i}`;
      questions.push(testQuestion(id, { flagged }));
      if (answer !== undefined)
        answers.push({ questionId: id, correct: answer });
    }
  };
  add("c", counts.correct, true);
  add("w", counts.wrong, false);
  add("n", counts.new);
  add("f", counts.flagged ?? 0, true, true);
  return { subject: { name, questions }, answers };
}

// answeredAt を渡すと、身についている具合の答えをその日時にする（渡さなければ固定した今の日時）
async function resetWithAnswers(
  list: ReturnType<typeof subjectWith>[],
  answeredAt?: Date,
) {
  const ids = await resetQuestions(list.map((s) => s.subject));
  const answers = list.flatMap((s) =>
    s.answers.map((a) => ({ ...a, answeredAt })),
  );
  if (answers.length > 0) await insertAnswers(answers);
  return ids;
}

// 固定した今日（2026-01-15 木曜。e2e/fixtures.ts）から n 日前の、日本時間 9 時
function daysAgo(n: number): Date {
  const d = new Date(FIXED_NOW);
  d.setUTCDate(d.getUTCDate() - n);
  return d;
}

// 連続日数のための答え。最後に正解した問題（s0-c0）に正解を足すので、身についている具合は変わらない
async function insertStreak(daysBack: number[]) {
  await insertAnswers(
    daysBack.map((n) => ({
      questionId: "s0-c0",
      correct: true,
      answeredAt: daysAgo(n),
    })),
  );
}

// home-default と同じ4つの Subject
function defaultSubjects() {
  return [
    subjectWith("AWS SAA", "s0", { correct: 150, wrong: 50, new: 40 }),
    subjectWith("Python", "s1", {
      correct: 30,
      wrong: 10,
      new: 8,
      flagged: 1,
    }),
    subjectWith("TypeScript", "s2", { correct: 61, wrong: 11, new: 0 }),
    subjectWith("Linux", "s3", { correct: 0, wrong: 0, new: 30 }),
  ];
}

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

// 絵の上の大きい連続日数と、低くなった絵に残る小さい連続日数
function bigStreak(page: Page) {
  return page.getByTestId("streak");
}

// 大きい連続日数と炎を、まとめて薄くする入れ物
function fadingStreak(page: Page) {
  return page.locator('[data-shrink="out"]');
}

function smallStreak(page: Page) {
  return page.getByTestId("streak-small");
}

test.describe("ログインした状態を保存したもので開く", () => {
  test.use({ storageState: SIGNED_IN_STATE });

  test("home-empty：科目がなければ、連続日数を出さない", async ({ page }) => {
    await resetQuestions();
    await page.goto("/");
    await expect(page.getByText("まだ科目がありません")).toBeVisible();
    await expect(page.getByText(/連続/)).toHaveCount(0);
    await expectFullPage(page, "home-empty.png");
  });

  test("home-default：連続日数と科目のカードを出し、押すと解く準備に移る", async ({
    page,
  }) => {
    // Python の不備の問題は数えず、ホームには不備の数も出さない
    const list = defaultSubjects();
    const ids = await resetWithAnswers(list);
    // 今日を含めて12日続いている
    await insertStreak(range(1, 11));
    await page.goto("/");
    const subjects = page.getByRole("list", { name: "科目" });
    // 並びは listSubjects の Vitest で確かめる。ここでは読み終えるのを待つ
    await expect(subjects.getByRole("link")).toHaveCount(list.length);
    await expect(bigStreak(page)).toHaveText("12日連続");
    await expect(
      page.getByRole("img", {
        name: "7日間のうち解いた日：6日前、5日前、4日前、3日前、2日前、昨日、今日",
      }),
    ).toBeVisible();
    const python = subjects.getByRole("link", { name: "Python" });
    await expect(
      python.getByRole("img", { name: "正解 30、不正解 10、まだ 8" }),
    ).toBeVisible();
    await expectFullPage(page, "home-default.png");

    await openMenu(page);
    await expect(page).toHaveScreenshot("home-menu-open.png");
    await menuButton(page).click();

    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expectFullPage(page, "home-default-dark.png");
    await page.emulateMedia({ colorScheme: "light" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    await page.setViewportSize({ width: 390, height: 844 });
    await expectFullPage(page, "home-default-mobile.png");
    // 送るほど科目がないので、絵は低くならない
    await scrollTo(page, 400);
    await expectSceneHeight(page, 281);

    await python.click();
    await expect(page).toHaveURL(`/subjects/${ids[1]}`);
  });

  test("home-streak-pending：今日まだのときは「今日はまだ」を添え、低くなった絵には出さない", async ({
    page,
  }) => {
    // 昨日まで12日続いていて、今日はまだ
    await resetWithAnswers(defaultSubjects(), daysAgo(1));
    await insertStreak(range(2, 12));
    await page.goto("/");
    await expect(bigStreak(page)).toHaveText("12日連続今日はまだ");
    await expectFullPage(page, "home-streak-pending.png");

    await page.setViewportSize({ width: 390, height: 844 });
    await expectFullPage(page, "home-streak-pending-mobile.png");

    await page.setViewportSize({ width: 390, height: 320 });
    await scrollTo(page, 400);
    await expectSceneHeight(page, 88);
    await expect(smallStreak(page)).toHaveCSS("opacity", "1");
    await expect(smallStreak(page)).toHaveText("12日連続");
  });

  test("home-no-streak：0日のときは文にし、低くなった絵には何も残さない", async ({
    page,
  }) => {
    // 3日前だけ答え、昨日も今日も答えていない
    await resetWithAnswers(defaultSubjects(), daysAgo(3));
    await page.goto("/");
    await expect(bigStreak(page)).toHaveText("今日解くと連続日数が始まります");
    await expect(
      page.getByRole("img", { name: "7日間のうち解いた日：3日前" }),
    ).toBeVisible();
    await expectFullPage(page, "home-no-streak.png");

    await page.setViewportSize({ width: 390, height: 844 });
    await expectFullPage(page, "home-no-streak-mobile.png");

    await page.setViewportSize({ width: 390, height: 320 });
    await scrollTo(page, 400);
    await expectSceneHeight(page, 88);
    await expect(smallStreak(page)).toHaveCount(0);
  });

  test("home-long：9,999日でも1行に収まる", async ({ page }) => {
    // 今日を含めて9999日続いている
    await resetWithAnswers(defaultSubjects());
    await insertStreak(range(1, 9998));
    await page.goto("/");
    await expect(bigStreak(page)).toHaveText("9,999日連続");
    await expectFullPage(page, "home-long.png");

    // 絵がいちばん狭い幅でも、紙に重ならずに1行に収まる
    await page.setViewportSize({ width: 640, height: 720 });
    // toHaveText は、流し込みの途中の、まだ見えていない要素でも通る
    await expect(bigStreak(page)).toBeVisible();
    const streak = (await bigStreak(page).boundingBox())!;
    const paper = (await page.getByRole("main").boundingBox())!;
    expect(streak.x + streak.width).toBeLessThanOrEqual(paper.x);
    expect(streak.height).toBeLessThanOrEqual(64);

    await page.setViewportSize({ width: 390, height: 844 });
    await expectFullPage(page, "home-long-mobile.png");
  });

  test("科目の名前が長いと、スマホの幅ではカードの中で折り返し、隣のカードと高さがそろう", async ({
    page,
  }) => {
    // 空白で区切れない長い語も、カードの中で折り返す
    const long =
      "AWS Certified Solutions Architect Associate SupercalifragilisticexpialidociousArchitecture";
    const counts = { correct: 1, wrong: 1, new: 1 };
    await resetWithAnswers([
      subjectWith(long, "s0", counts),
      subjectWith("Python", "s1", counts),
    ]);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const subjects = page.getByRole("list", { name: "科目" });
    const longCard = subjects.getByRole("link", { name: long });
    const shortCard = subjects.getByRole("link", { name: "Python" });
    await expect(longCard).toBeVisible();
    await expect(shortCard).toBeVisible();

    const name = await longCard.getByText(long).evaluate((el) => ({
      overflow: el.scrollWidth - el.clientWidth,
      lines: el.clientHeight / parseFloat(getComputedStyle(el).lineHeight),
    }));
    expect(name.overflow).toBeLessThanOrEqual(0);
    expect(name.lines).toBeGreaterThan(1.5);

    const longBox = (await longCard.boundingBox())!;
    const shortBox = (await shortCard.boundingBox())!;
    expect(shortBox.y).toBe(longBox.y);
    expect(shortBox.height).toBe(longBox.height);
  });

  test("home-many：スマホの幅で下へ送ると絵が低くなり、小さい連続日数とメニューが残る。広い幅では絵が動かない", async ({
    page,
  }) => {
    const base = [
      "AWS SAA",
      "AWS DVA",
      "Python",
      "TypeScript",
      "Linux",
      "Docker",
      "Kubernetes",
      "SQL",
    ];
    const names = [
      ...base,
      ...base.map((name) => `${name} 2`),
      ...base.map((name) => `${name} 3`),
    ];
    const counts = [
      { correct: 3, wrong: 3, new: 14 },
      { correct: 16, wrong: 11, new: 30 },
      { correct: 43, wrong: 17, new: 34 },
      { correct: 0, wrong: 0, new: 131 },
      { correct: 78, wrong: 87, new: 3 },
      { correct: 55, wrong: 37, new: 113 },
      { correct: 19, wrong: 7, new: 16 },
      { correct: 53, wrong: 9, new: 17 },
    ];
    await resetWithAnswers(
      names.map((name, i) =>
        subjectWith(name, `s${i}`, counts[i % counts.length]),
      ),
    );
    // 今日を含めて12日続いている
    await insertStreak(range(1, 11));
    await page.goto("/");
    await expect(
      page.getByRole("list", { name: "科目" }).getByRole("link"),
    ).toHaveCount(names.length);
    await expectFullPage(page, "home-many.png");
    await expectBarStays(page, 100);
    await expectSceneHeight(page, 720);
    await expect(fadingStreak(page)).toHaveCSS("opacity", "1");

    await page.setViewportSize({ width: 390, height: 844 });
    await scrollTo(page, 0);
    await expectSceneHeight(page, 281);
    await expect(smallStreak(page)).toHaveCSS("opacity", "0");

    // 送れる長さが、低くなりきるまで（193px）に少し足りなくても、小さいほうが読める
    await scrollTo(page, 145);
    await expect(smallStreak(page)).toHaveCSS("opacity", "1");

    await scrollTo(page, 400);
    await expectSceneHeight(page, 88);
    await expect(fadingStreak(page)).toHaveCSS("opacity", "0");
    await expect(smallStreak(page)).toHaveCSS("opacity", "1");
    await expect(smallStreak(page)).toHaveText("12日連続");
    await expect(menuButton(page)).toBeInViewport({ ratio: 1 });
    await expect(page).toHaveScreenshot("home-scrolled-mobile.png");

    await scrollTo(page, 0);
    await expectSceneHeight(page, 281);
    await expect(fadingStreak(page)).toHaveCSS("opacity", "1");
    await expect(smallStreak(page)).toHaveCSS("opacity", "0");
  });
});

// ログアウトするとセッションが消えるので、保存したログインの状態を使わず、ここで作ったセッションで試す
test("ログアウトするとログインに移り、戻っても中身は見えない", async ({
  page,
  baseURL,
}) => {
  await page.context().addCookies(await signedInCookies(baseURL ?? ""));
  await page.goto("/");
  await expect(page).toHaveURL("/");

  await openMenu(page);
  await page.getByRole("button", { name: "ログアウト" }).click();
  await expect(page).toHaveURL("/login");

  await page.goBack();
  await expect(page).toHaveURL(/^[^?]*\/login\?next=%2F$/);
  await expect(
    page.getByRole("button", { name: "Google でログインする" }),
  ).toBeVisible();
});
