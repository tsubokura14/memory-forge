import type { Locator, Page } from "@playwright/test";
import { expect, scrollToTop, test } from "./fixtures";
import { resetQuestions, type TestQuestion, testQuestion } from "./questions";
import {
  answerUnselected,
  button,
  decorators,
  failActions,
  next,
  openSetup,
  segment,
  start,
  topicQuestions,
} from "./study";
import { SIGNED_IN_STATE } from "./test-user";

test.use({ storageState: SIGNED_IN_STATE });

// 使う場面の Python（Basics 12問・Decorators 10問・Generators 9問・Typing 8問・Async 9問）
const python = [
  ...topicQuestions("Basics", 12),
  ...topicQuestions("Decorators", 10),
  ...topicQuestions("Generators", 9),
  ...topicQuestions("Typing", 8),
  ...topicQuestions("Async", 9),
];

// id の頭から順に答えを入れる記録。correct 問を正解、続く wrong 問を不正解にする
function answersFor(prefix: string, correct: number, wrong: number) {
  return Array.from({ length: correct + wrong }, (_, i) => ({
    questionId: `${prefix}${i + 1}`,
    correct: i < correct,
  }));
}

// Python の答えた記録。Decorators は印を付ける dec1 も答えておき、印の付いた問題を数えないことが画像でわかるようにする
// （dec1 に印を付けると、Basics 10・2・0、Decorators 5・3・1、Generators 5・2・2、Typing 0・0・8、Async 6・1・2）
const pythonAnswers = [
  ...answersFor("bas", 10, 2),
  { questionId: "dec1", correct: true },
  ...answersFor("dec", 6, 3).slice(1),
  ...answersFor("gen", 5, 2),
  ...answersFor("asy", 6, 1),
];

function pageOverflowY(page: Page) {
  return page.evaluate(
    () => document.documentElement.scrollHeight - window.innerHeight,
  );
}

// スマホの2つの大きさで、ページを送らずに、上のバーから解きはじめるまでが収まっていることを確かめる
async function expectSetupFits(page: Page) {
  for (const size of [
    { width: 390, height: 664 },
    { width: 375, height: 553 },
  ]) {
    await page.setViewportSize(size);
    await expect.poll(() => pageOverflowY(page)).toBeLessThanOrEqual(0);
    await expect(start(page)).toBeInViewport({ ratio: 1 });
  }
}

test("setup-default：印の付いた問題があると、除いたことを start の上に出す。スマホの幅では1画面に収まる", async ({
  page,
}) => {
  await openSetup(
    page,
    python.map((q) => (q.id === "dec1" ? { ...q, flagged: true } : q)),
    pythonAnswers,
  );
  await expect(page.getByText("問は不備があるので出しません")).toBeVisible();
  await expect(page.getByRole("radio", { name: "All" })).toBeChecked();
  await expect(segment(page, "対象", "すべて")).toBeChecked();
  await expect(segment(page, "順番", "順番どおり")).toBeChecked();
  await expect(segment(page, "問題数", "10問")).toBeChecked();
  await expect(page).toHaveScreenshot("setup-default.png", { fullPage: true });

  await expectSetupFits(page);
  await page.setViewportSize({ width: 390, height: 664 });
  await expect(page).toHaveScreenshot("setup-default-mobile.png", {
    fullPage: true,
  });
});

test("setup-none：Topic の問題が全部印付きだと、理由を出し、start を押せない", async ({
  page,
}) => {
  await openSetup(
    page,
    python.map((q) =>
      q.topic === "Typing" || q.id === "dec1" ? { ...q, flagged: true } : q,
    ),
    pythonAnswers,
  );
  await page.getByRole("radio", { name: "Typing" }).click();
  await expect(
    page.getByText(
      "Typing の 8 問すべてに不備があるので、出せる問題がありません。",
    ),
  ).toBeVisible();
  await expect(page.getByText("問は不備があるので出しません")).toHaveCount(0);
  await expect(start(page)).toHaveText("解きはじめる");
  await expect(start(page)).toBeDisabled();
  await expect(page).toHaveScreenshot("setup-none.png", { fullPage: true });

  await expectSetupFits(page);
  await page.setViewportSize({ width: 390, height: 664 });
  await expect(page).toHaveScreenshot("setup-none-mobile.png", {
    fullPage: true,
  });
});

test("setup-few：Topic の問題が足りないと、Topic の名前で案内し、ある分の数を添える", async ({
  page,
}) => {
  await openSetup(page, python, pythonAnswers);
  await page.getByRole("radio", { name: "Typing" }).click();
  await expect(
    page.getByText("Typing で出せるのは 8 問だけです。"),
  ).toBeVisible();
  await expect(start(page)).toHaveText("8問を解きはじめる");
  await expect(page).toHaveScreenshot("setup-few.png", { fullPage: true });
});

test("All で問題が足りないと、Subject の名前で案内する", async ({ page }) => {
  await openSetup(page, topicQuestions("Basics", 3));
  await expect(
    page.getByText("Python で出せるのは 3 問だけです。"),
  ).toBeVisible();
  await expect(start(page)).toHaveText("3問を解きはじめる");
});

test("setup-unanswered：lowest accuracy で解いた問題がないと、理由を出し、start を押せない", async ({
  page,
}) => {
  await openSetup(page, python, pythonAnswers);
  await page.getByRole("radio", { name: "Typing" }).click();
  await page.getByRole("radio", { name: "苦手な順" }).click();
  await expect(
    page.getByText(
      "Typing にはまだ解いた問題がないので、苦手な順では出せません。",
    ),
  ).toBeVisible();
  await expect(start(page)).toHaveText("解きはじめる");
  await expect(start(page)).toBeDisabled();
  await scrollToTop(page);
  await expect(page).toHaveScreenshot("setup-unanswered.png", {
    fullPage: true,
  });
});

// setup-default と同じ Python（dec1 に印）
const flaggedPython = python.map((q) =>
  q.id === "dec1" ? { ...q, flagged: true } : q,
);

test("setup-target-wrong：間違いで絞ると、最後に間違えた問題の数で出せる数を出す", async ({
  page,
}) => {
  await openSetup(page, flaggedPython, pythonAnswers);
  await page.getByRole("radio", { name: "Decorators" }).click();
  await segment(page, "対象", "間違い").click();
  await segment(page, "順番", "ばらばら").click();
  await expect(
    page.getByText("Decorators で出せるのは 3 問だけです。"),
  ).toBeVisible();
  await expect(start(page)).toHaveText("3問を解きはじめる");
  await scrollToTop(page);
  await expect(page).toHaveScreenshot("setup-target-wrong.png", {
    fullPage: true,
  });
});

test("setup-target-empty：間違いで絞ると0問なら、理由を出し、start を押せない", async ({
  page,
}) => {
  await openSetup(page, flaggedPython, pythonAnswers);
  await page.getByRole("radio", { name: "Typing" }).click();
  await segment(page, "対象", "間違い").click();
  await expect(
    page.getByText(
      "Typing には最後に間違えた問題がないので、出せる問題がありません。",
    ),
  ).toBeVisible();
  await expect(start(page)).toHaveText("解きはじめる");
  await expect(start(page)).toBeDisabled();
  await expect(page).toHaveScreenshot("setup-target-empty.png", {
    fullPage: true,
  });
});

test("setup-target-unanswered-lowest：未出題と苦手な順を選ぶと、理由を出し、start を押せない", async ({
  page,
}) => {
  await openSetup(page, flaggedPython, pythonAnswers);
  await segment(page, "対象", "未出題").click();
  await segment(page, "順番", "苦手な順").click();
  await expect(
    page.getByText("未出題の問題は、苦手な順では出せません。"),
  ).toBeVisible();
  await expect(start(page)).toBeDisabled();
  await scrollToTop(page);
  await expect(page).toHaveScreenshot("setup-target-unanswered-lowest.png", {
    fullPage: true,
  });
});

test("未出題・復習で絞ると0問なら、それぞれの理由を出す", async ({ page }) => {
  await openSetup(page, python, pythonAnswers);
  await page.getByRole("radio", { name: "Basics" }).click();
  await segment(page, "対象", "未出題").click();
  await expect(
    page.getByText(
      "Basics にはまだ解いていない問題がないので、出せる問題がありません。",
    ),
  ).toBeVisible();
  await expect(start(page)).toBeDisabled();

  await page.getByRole("radio", { name: "Typing" }).click();
  await segment(page, "対象", "復習").click();
  await expect(
    page.getByText(
      "Typing にはまだ解いた問題がないので、出せる問題がありません。",
    ),
  ).toBeVisible();
  await expect(start(page)).toBeDisabled();
});

test("対象を選んでやめると、選んだ対象のまま Setup に戻り、読み込み直すと「すべて」に戻る", async ({
  page,
}) => {
  await openSetup(page, topicQuestions("Async", 3));
  await segment(page, "対象", "未出題").click();
  await start(page).click();
  await expect(page.getByText("1 / 3", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "やめる" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "やめる" })
    .click();
  await expect(segment(page, "対象", "未出題")).toBeChecked();

  await page.reload();
  await expect(page.getByTestId("setup-loading")).toHaveCount(0);
  await expect(segment(page, "対象", "すべて")).toBeChecked();
});

test("間違えた Result から Home に戻って同じ Subject を開くと、最初の選び方の Setup が出る", async ({
  page,
}) => {
  await openSetup(page, topicQuestions("Async", 3));
  await segment(page, "対象", "未出題").click();
  await start(page).click();
  for (let i = 1; i <= 3; i++) {
    await answerUnselected(page);
    await next(page);
  }
  await expect(button(page, "間違えた問題を解き直す")).toBeVisible();

  await page.getByRole("link", { name: "ホームへ戻る" }).click();
  await expect(page).toHaveURL("/");
  await page.getByRole("main").locator('a[href^="/subjects/"]').first().click();

  await expect(start(page)).toBeVisible();
  await expect(segment(page, "対象", "すべて")).toBeChecked();
});

// setup-many の Topic ごとの [correct, wrong, new]。30の Topic でくり返す
const MANY_COUNTS = [
  [1, 1, 3],
  [3, 3, 6],
  [3, 1, 2],
  [3, 0, 4],
  [0, 0, 8],
  [4, 1, 4],
];

// Topic が30個ある Subject の Setup を開く
async function openManyTopics(page: Page) {
  const questions: TestQuestion[] = [];
  const records: { questionId: string; correct: boolean }[] = [];
  for (let t = 1; t <= 30; t++) {
    const [correct, wrong, fresh] = MANY_COUNTS[(t - 1) % MANY_COUNTS.length];
    for (let i = 1; i <= correct + wrong + fresh; i++) {
      const id = `m${t}-${i}`;
      questions.push(
        testQuestion(id, { topic: `Topic ${String(t).padStart(2, "0")}` }),
      );
      if (i <= correct + wrong)
        records.push({ questionId: id, correct: i <= correct });
    }
  }
  await openSetup(page, questions, records);
  await expect(page.getByRole("radio", { name: "Topic 30" })).toBeVisible();
}

test("setup-many：Topic が多いと、行が続く。スマホの幅では、一覧の中だけを送る", async ({
  page,
}) => {
  await openManyTopics(page);
  await expect(page).toHaveScreenshot("setup-many.png", { fullPage: true });

  await expectSetupFits(page);
  await page.setViewportSize({ width: 390, height: 664 });
  await expect(page).toHaveScreenshot("setup-many-mobile.png", {
    fullPage: true,
  });
});

// Topic の一覧。中だけを送れる
function topicList(page: Page) {
  return page.getByRole("radiogroup", { name: "Topic" });
}

test("スマホの幅では、選ばれている All の行が開いたときに見え、Topic の一覧と一緒に送られる", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await openManyTopics(page);
  const list = topicList(page);
  const all = page.getByRole("radio", { name: "All" });
  const last = page.getByRole("radio", { name: "Topic 30" });
  await expect(all).toBeChecked();
  await expect(all).toBeInViewport({ ratio: 1 });
  await expect(last).not.toBeInViewport();

  await list.evaluate((e) => e.scrollTo(0, e.scrollHeight));
  await expect(all).not.toBeInViewport();
  await last.click();
  await expect(last).toBeChecked();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

function overflowY(list: Locator) {
  return list.evaluate((e) => e.scrollHeight - e.clientHeight);
}

test("スマホの幅でも、Topic が少なく全部が収まるときは、一覧を送らない", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await openSetup(page, topicQuestions("Basics", 12));
  await expect(topicList(page).getByRole("radio")).toHaveCount(2);
  expect(await overflowY(topicList(page))).toBe(0);
});

test("スマホの幅で、注意書きと読み込めなかった帯がすべて出ても、1画面に収まる", async ({
  page,
}) => {
  // 注意書きが2行に折り返す長さの名前
  const topic = "Networking and Content Delivery";
  await openSetup(
    page,
    flaggedPython.map((q) => (q.topic === "Decorators" ? { ...q, topic } : q)),
    pythonAnswers,
  );
  await page.getByRole("radio", { name: topic }).click();
  await failActions(page);
  await start(page).click();
  await expect(page.getByRole("main").getByRole("alert")).toBeVisible();
  await expect(page.getByText("問は不備があるので出しません")).toBeVisible();
  await expect(
    page.getByText(`${topic} で出せるのは 9 問だけです。`),
  ).toBeVisible();
  await expectSetupFits(page);
});

test("画面がとても低いときだけ、Topic の一覧に高さを残してページを送れる", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 360 });
  await openManyTopics(page);
  expect(await pageOverflowY(page)).toBeGreaterThan(0);
  expect((await topicList(page).boundingBox())?.height).toBeGreaterThan(90);
  await start(page).scrollIntoViewIfNeeded();
  await expect(start(page)).toBeInViewport({ ratio: 1 });
  expect((await page.getByRole("banner").boundingBox())?.y).toBe(0);
});

// 読み込みを流し込む途中で見つからないとわかるので、HTTP の状態ではなく、出した中身で確かめる
test("ない Subject の Setup は、見つからない画面を出す", async ({ page }) => {
  await resetQuestions();
  await page.goto("/subjects/999999");
  await expect(page.getByText("This page could not be found.")).toBeVisible();
});

test("数字でない id の Setup も、見つからない画面を出す", async ({ page }) => {
  await page.goto("/subjects/abc");
  await expect(page.getByText("This page could not be found.")).toBeVisible();
});

test("問題を読めなかったら、Setup のまま帯と retry を出し、retry で始められる", async ({
  page,
}) => {
  await openSetup(page, decorators);
  await failActions(page);
  await start(page).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    /問題を読み込めませんでした。/,
  );

  await page.unrouteAll();
  await page.getByRole("button", { name: "もう一度読み込む" }).click();
  await expect(page.getByText("1 / 10", { exact: true })).toBeVisible();
});
