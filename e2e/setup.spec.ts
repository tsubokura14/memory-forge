import type { Locator, Page } from "@playwright/test";
import {
  expect,
  expectFullPage,
  expectScrollY,
  menuButton,
  menuLink,
  openMenu,
  scrollTo,
  test,
} from "./fixtures";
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
  waitForStudy,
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

// スマホの2つの大きさで、ページを送らずに、絵から解きはじめるまでが収まっていることを確かめる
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

// 見出しの行の、不備の印の意味
function flagLegend(page: Page) {
  return page.getByText("不備は出題なし");
}

test("setup-default：不備のある問題があると、見出しの行と、その Topic の行に出す。スマホの幅では1画面に収まる", async ({
  page,
}) => {
  await openSetup(
    page,
    python.map((q) => (q.id === "dec1" ? { ...q, flagged: true } : q)),
    pythonAnswers,
  );
  await expect(flagLegend(page)).toBeVisible();
  await expect(page.getByRole("radio", { name: "All" })).toBeChecked();
  // 丸と数だけの行でも、読み上げでは何の数かがわかる。0の項目も出す
  await expect(
    page.getByRole("radio", { name: "Decorators" }),
  ).toHaveAccessibleName("Decorators 正解 5 不正解 3 まだ 1 不備 1 63%");
  await expect(
    page.getByRole("radio", { name: "Typing" }),
  ).toHaveAccessibleName("Typing 正解 0 不正解 0 まだ 8 —");
  await expect(segment(page, "対象", "すべて")).toBeChecked();
  await expect(segment(page, "順番", "順番どおり")).toBeChecked();
  await expect(segment(page, "問題数", "10問")).toBeChecked();
  await expectFullPage(page, "setup-default.png");

  await expectSetupFits(page);
  await page.setViewportSize({ width: 390, height: 664 });
  await expectFullPage(page, "setup-default-mobile.png");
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
  await expect(start(page)).toHaveText("解きはじめる");
  await expect(start(page)).toBeDisabled();
  await expectFullPage(page, "setup-none.png");

  await expectSetupFits(page);
  await page.setViewportSize({ width: 390, height: 664 });
  await expectFullPage(page, "setup-none-mobile.png");
});

test("setup-few：問題が足りないと、出せる数を案内し、解きはじめるにも添える。不備がなければ、不備の印の意味は出さない", async ({
  page,
}) => {
  await openSetup(page, python, pythonAnswers);
  await page.getByRole("radio", { name: "Typing" }).click();
  await expect(page.getByText("この選び方で出せるのは8問です")).toBeVisible();
  await expect(flagLegend(page)).toHaveCount(0);
  await expect(start(page)).toHaveText("8問を解きはじめる");
  await expectFullPage(page, "setup-few.png");

  // 高さ 664 では、選んだ行が一覧の下に隠れて写らない
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("radio", { name: "Typing" })).toBeInViewport();
  await expectFullPage(page, "setup-few-mobile.png");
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
  await expectFullPage(page, "setup-unanswered.png");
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
  await expect(page.getByText("この選び方で出せるのは3問です")).toBeVisible();
  await expect(start(page)).toHaveText("3問を解きはじめる");
  await expectFullPage(page, "setup-target-wrong.png");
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
  await expectFullPage(page, "setup-target-empty.png");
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
  await expectFullPage(page, "setup-target-unanswered-lowest.png");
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
  await expectFullPage(page, "setup-many.png");

  await expectSetupFits(page);
  await page.setViewportSize({ width: 390, height: 664 });
  await expectFullPage(page, "setup-many-mobile.png");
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

test("広い幅では、Topic が多くても、絵と解きはじめるは画面に残り、一覧はページごと送る", async ({
  page,
}) => {
  await openManyTopics(page);
  await expect(start(page)).toBeInViewport({ ratio: 1 });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await expect(page.getByRole("radio", { name: "Topic 30" })).toBeInViewport();
  await expect(start(page)).toBeInViewport({ ratio: 1 });
  expect((await page.getByRole("banner").boundingBox())?.y).toBe(0);
});

test("Topic・対象・順番・問題数は、Tab で選んでいるものに移り、矢印キーで別々に選べる", async ({
  page,
}) => {
  await openSetup(page, python, pythonAnswers);
  await menuButton(page).focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("radio", { name: "All" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  const basics = page.getByRole("radio", { name: "Basics" });
  await expect(basics).toBeFocused();
  await expect(basics).toBeChecked();

  for (const [group, from, to] of [
    ["対象", "すべて", "未出題"],
    ["順番", "順番どおり", "ばらばら"],
    ["問題数", "10問", "20問"],
  ] as const) {
    await page.keyboard.press("Tab");
    await expect(segment(page, group, from)).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(segment(page, group, to)).toBeFocused();
    await expect(segment(page, group, to)).toBeChecked();
  }
  // ほかの組で選んでも、前に選んだものは変わらない
  await expect(basics).toBeChecked();
  await expect(segment(page, "対象", "未出題")).toBeChecked();
  await expect(segment(page, "順番", "ばらばら")).toBeChecked();
});

test("スマホの幅では、矢印キーで選んだ Topic が見えるところまで、一覧の中だけが送られる", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await openManyTopics(page);
  await page.getByRole("radio", { name: "All" }).focus();
  // 一番上から上へ移ると、一番下に回る
  await page.keyboard.press("ArrowUp");
  const last = page.getByRole("radio", { name: "Topic 30" });
  await expect(last).toBeChecked();
  await expect(last).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test("広い幅では、矢印キーで選んだ Topic が、下に固定した「解きはじめる」に隠れない", async ({
  page,
}) => {
  await openManyTopics(page);
  await page.getByRole("radio", { name: "All" }).focus();
  // 720px の高さでは、10番目までに、画面の下の端を越える
  for (let i = 1; i <= 10; i++) {
    await page.keyboard.press("ArrowDown");
    const row = page.getByRole("radio", {
      name: `Topic ${String(i).padStart(2, "0")}`,
    });
    await expect(row).toBeChecked();
    const box = (await row.boundingBox())!;
    const bar = (await start(page).boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(bar.y);
  }
});

test("広い幅で、読み込めなかった帯が出ていても、矢印キーで選んだ Topic が帯に隠れない", async ({
  page,
}) => {
  await openManyTopics(page);
  await failActions(page);
  await start(page).click();
  const alert = page.getByRole("main").getByRole("alert");
  await expect(alert).toBeVisible();
  await page.getByRole("radio", { name: "All" }).focus();
  for (let i = 1; i <= 10; i++) {
    await page.keyboard.press("ArrowDown");
    const row = page.getByRole("radio", {
      name: `Topic ${String(i).padStart(2, "0")}`,
    });
    await expect(row).toBeChecked();
    const box = (await row.boundingBox())!;
    const bar = (await alert.boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(bar.y);
  }
});

// アプリの JavaScript を止めて、画面が見えてから動き出すまでの間を作る。返す関数を呼ぶと動き出す
async function holdScripts(page: Page) {
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route(/\/_next\/static\/.*\.js/, async (route) => {
    await released;
    await route.continue();
  });
  return release;
}

test("動き出す前に下へ送っても、動き出したときに一番上へ戻らない", async ({
  page,
}) => {
  await openManyTopics(page);
  const release = await holdScripts(page);
  // 読み込みが終わるのは動き出したあとなので、待たない
  await page.goto(page.url(), { waitUntil: "commit" });
  await expect(page.getByRole("radio", { name: "Topic 30" })).toBeVisible();
  await scrollTo(page, 400);
  await expectScrollY(page, 400);

  release();
  await waitForStudy(page);
  await expectScrollY(page, 400);
});

test("ほかの画面から「戻る」で戻ると、送った位置のまま", async ({ page }) => {
  await openManyTopics(page);
  await scrollTo(page, 400);
  await openMenu(page);
  await menuLink(page, "設定").click();
  await expect(page).toHaveURL("/settings");
  await expect(page.getByRole("heading", { name: "明るさ" })).toBeVisible();
  await page.goBack();
  await expect(start(page)).toBeVisible();
  await expectScrollY(page, 400);
});

test("長い科目の名前は、スマホの幅では2行までで切り、広い幅では全部出す", async ({
  page,
}) => {
  const name =
    "AWS Certified Solutions Architect Associate の模擬試験と、間違えやすい問題のまとめ";
  const [id] = await resetQuestions([
    { name, questions: topicQuestions("Basics", 12) },
  ]);
  await page.goto(`/subjects/${id}`);
  const heading = page.getByRole("heading", { level: 1, name });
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

  await expectSetupFits(page);
  for (const height of [664, 553]) {
    await page.setViewportSize({ width: 390, height });
    const narrow = await lines();
    expect(narrow.shown).toBe(2);
    expect(narrow.all).toBeGreaterThan(2);
    // 紙や、「←」・メニューに重ならない
    const box = (await heading.boundingBox())!;
    const topic = (await page
      .getByRole("heading", { name: "Topic" })
      .boundingBox())!;
    expect(box.y + box.height).toBeLessThan(topic.y - 10);
    await menuButton(page).click({ trial: true });
    await page
      .getByRole("link", { name: "ホームへ戻る" })
      .click({ trial: true });
  }
});

test("スマホの幅で、注意書きと読み込めなかった帯がすべて出ても、1画面に収まる", async ({
  page,
}) => {
  // 注意書きが2行に折り返す長さの名前
  const topic = "Networking and Content Delivery";
  await openSetup(
    page,
    flaggedPython.map((q) => (q.topic === "Typing" ? { ...q, topic } : q)),
    pythonAnswers,
  );
  await page.getByRole("radio", { name: topic }).click();
  await failActions(page);
  await start(page).click();
  await expect(page.getByRole("main").getByRole("alert")).toBeVisible();
  // 帯は、選び方を変えても残る
  await segment(page, "対象", "間違い").click();
  await expect(
    page.getByText(`${topic} には最後に間違えた問題がない`),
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
