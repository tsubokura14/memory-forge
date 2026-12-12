import type { Download, Page } from "@playwright/test";
import { expect, pressBack, test } from "./fixtures";
import {
  insertAnswers,
  resetQuestions,
  type TestQuestion,
  testQuestion,
} from "./questions";
import { SIGNED_IN_STATE } from "./test-user";

test.use({ storageState: SIGNED_IN_STATE });

// 合意したスクリーンショットと同じ10問（Python）
const python: TestQuestion[] = [
  [
    "k3f9a2",
    "Decorators",
    "single",
    "次のコードを実行したとき、出力されるものはどれか。",
  ],
  [
    "p81xq0",
    "Decorators",
    "multiple",
    "functools.wraps について、正しいものをすべて選べ。",
  ],
  [
    "m2v7c4",
    "Decorators",
    "single",
    "デコレータを重ねて付けたとき、適用される順番はどれか。",
  ],
  [
    "z9d1e8",
    "Generators",
    "single",
    "ジェネレータの中で yield from がすることはどれか。",
  ],
  [
    "b4n6t1",
    "Generators",
    "multiple",
    "ジェネレータオブジェクトを作るものをすべて選べ。",
  ],
  [
    "h7r2w5",
    "Basics",
    "single",
    "ミュータブルな値をデフォルト引数にしたとき、起こることはどれか。",
  ],
  ["c0y8u3", "Basics", "multiple", "イミュータブルな型をすべて選べ。"],
  ["e5s4j9", "Typing", "single", "TypedDict でできることはどれか。"],
  ["t1g6l7", "Async", "single", "asyncio.gather が返すものはどれか。"],
  ["w8a3k2", "Async", "multiple", "await について、正しいものをすべて選べ。"],
].map(([id, topic, type, text]) =>
  testQuestion(id, {
    topic,
    type: type as TestQuestion["type"],
    text,
    correct: type === "multiple" ? ["A", "B"] : ["C"],
  }),
);

// 問題ごとの [正解の数, 不正解の数]
const records: Record<string, [number, number]> = {
  k3f9a2: [1, 0],
  p81xq0: [1, 1],
  m2v7c4: [2, 1],
  b4n6t1: [3, 1],
  h7r2w5: [1, 2],
  c0y8u3: [4, 1],
  t1g6l7: [2, 2],
  w8a3k2: [2, 1],
};

function many(prefix: string, count: number): TestQuestion[] {
  return Array.from({ length: count }, (_, i) =>
    testQuestion(`${prefix}${i + 1}`, { topic: "Basics" }),
  );
}

// 合意したスクリーンショットで印の付いている問題
const flaggedIds = ["p81xq0", "c0y8u3"];

async function resetPython(
  extraTopics: string[] = [],
  flagged: string[] = flaggedIds,
) {
  await resetQuestions([
    {
      name: "Python",
      questions: [
        ...python.map((q) => ({ ...q, flagged: flagged.includes(q.id) })),
        ...extraTopics.map((topic, i) =>
          testQuestion(`x${i + 1}`, { topic, text: `${topic} の問題文` }),
        ),
      ],
    },
    { name: "AWS SAA", questions: many("aws", 240) },
    {
      name: "TypeScript",
      questions: many("ts", 72).map((q, i) => ({ ...q, flagged: i < 3 })),
    },
    { name: "Linux", questions: many("linux", 30) },
  ]);
  await insertAnswers(
    Object.entries(records).flatMap(([questionId, [right, wrong]]) => [
      ...Array.from({ length: right }, () => ({ questionId, correct: true })),
      ...Array.from({ length: wrong }, () => ({ questionId, correct: false })),
    ]),
  );
}

// 480問（10問を48回くり返す）の Python
async function resetManyPython() {
  await resetQuestions([
    {
      name: "Python",
      questions: Array.from({ length: 48 }, (_, round) =>
        python.map((q) => ({ ...q, id: `${q.id}${round + 100}` })),
      ).flat(),
    },
  ]);
}

// サーバーアクションの通信（next-action の付いた POST）だけを選ぶ
function isServerAction(request: { method(): string; headers(): object }) {
  return request.method() === "POST" && "next-action" in request.headers();
}

function dropdown(page: Page, name: "科目" | "Topic") {
  return page.getByRole("button", { name, exact: true });
}

async function choose(page: Page, name: "科目" | "Topic", option: string) {
  await dropdown(page, name).click();
  await page.getByRole("option", { name: new RegExp(`^${option}`) }).click();
}

// Next.js が置く、ページの移動を知らせる alert と分けるため、main の中で探す
function loadError(page: Page) {
  return page.getByRole("main").getByRole("alert");
}

function rows(page: Page) {
  return page.getByRole("list", { name: "問題" }).getByRole("listitem");
}

async function openManage(page: Page) {
  await page.goto("/manage");
  await expect(rows(page).first()).toBeVisible();
}

function flaggedButton(page: Page) {
  return page.getByRole("button", { name: "不備", exact: true });
}

function unflag(page: Page, questionId: string) {
  return rows(page)
    .filter({ hasText: questionId })
    .getByRole("button", { name: "印を外す" });
}

// 保存されたファイルの中身を JSON として読む
async function readJson(file: Download) {
  const chunks = await (await file.createReadStream()).toArray();
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

test("manage-default：開くと、最初の Subject と All topics の1ページ目", async ({
  page,
}) => {
  await resetPython();
  await openManage(page);
  await expect(dropdown(page, "科目")).toHaveText(/Python/);
  await expect(dropdown(page, "Topic")).toHaveText(/すべての Topic/);
  await expect(rows(page)).toHaveCount(10);
  await expect(page).toHaveScreenshot("manage-default.png", { fullPage: true });
});

test("manage-subject-open", async ({ page }) => {
  await resetPython();
  await openManage(page);
  await dropdown(page, "科目").click();
  await expect(page.getByRole("option")).toHaveCount(4);
  await expect(page).toHaveScreenshot("manage-subject-open.png", {
    fullPage: true,
  });
});

test("プルダウンを開いたままページを送ると、一覧は上のバーの下に隠れる", async ({
  page,
}) => {
  await resetPython();
  await page.setViewportSize({ width: 390, height: 400 });
  await openManage(page);
  await dropdown(page, "科目").click();
  const list = page.getByRole("listbox", { name: "科目" });
  await expect(list).toBeVisible();
  // 一覧の上の端が、画面の上の端に来るまで送る（上のバーと重なる）
  await list.evaluate((ul) =>
    window.scrollBy(0, ul.getBoundingClientRect().top),
  );
  expect((await list.boundingBox())?.y).toBeCloseTo(0, 0);
  expect(
    await page.evaluate(
      () => document.elementFromPoint(195, 20)?.closest("header") !== null,
    ),
  ).toBe(true);
});

test("manage-topic-open：Topic を選ぶと、その問題だけになる", async ({
  page,
}) => {
  await resetPython();
  await openManage(page);
  await choose(page, "Topic", "Decorators");
  await expect(rows(page)).toHaveCount(3);
  await dropdown(page, "Topic").click();
  await expect(page).toHaveScreenshot("manage-topic-open.png", {
    fullPage: true,
  });
});

test("manage-topics-many", async ({ page }) => {
  await resetPython([
    "Closures",
    "Comprehensions",
    "Context managers",
    "Dataclasses",
    "Exceptions",
    "Iterators",
    "Modules",
    "Testing",
  ]);
  await openManage(page);
  await dropdown(page, "Topic").click();
  await expect(page).toHaveScreenshot("manage-topics-many.png", {
    fullPage: true,
  });
});

test("manage-empty", async ({ page }) => {
  await resetQuestions();
  await page.goto("/manage");
  await expect(page.getByText("まだ科目がありません。")).toBeVisible();
  await expect(dropdown(page, "科目")).toHaveCount(0);
  await expect(page).toHaveScreenshot("manage-empty.png", { fullPage: true });
});

test("manage-many：ページを移ると、その50問になる", async ({ page }) => {
  await resetManyPython();
  await openManage(page);
  // 番号は今のページの前後だけなので、2・3と順に移る
  await page.getByRole("button", { name: "2ページ" }).click();
  await expect(page.getByText("480問中 51–100")).toBeVisible();
  await page.getByRole("button", { name: "3ページ" }).click();
  await expect(page.getByText("480問中 101–150")).toBeVisible();
  await page.getByRole("button", { name: "4ページ" }).click();
  await expect(page.getByText("480問中 151–200")).toBeVisible();
  await expect(rows(page)).toHaveCount(50);
  await expect(page).toHaveScreenshot("manage-many.png", { fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByText("4 / 10")).toBeVisible();
  await expect(page).toHaveScreenshot("manage-many-mobile.png", {
    fullPage: true,
  });
});

test("Subject を変えると All topics と1ページ目に戻り、読み込み直しても Home から戻っても同じ選び方のまま", async ({
  page,
}) => {
  await resetPython();
  await openManage(page);
  await choose(page, "科目", "AWS SAA");
  await page.getByRole("button", { name: "2ページ" }).click();
  await expect(page.getByText("240問中 51–100")).toBeVisible();

  await choose(page, "科目", "Python");
  await choose(page, "Topic", "Typing");
  await expect(rows(page)).toHaveCount(1);
  await choose(page, "科目", "AWS SAA");
  await expect(dropdown(page, "Topic")).toHaveText(/すべての Topic/);
  await expect(page.getByText("240問中 1–50")).toBeVisible();

  await page.getByRole("button", { name: "2ページ" }).click();
  await expect(page.getByText("240問中 51–100")).toBeVisible();
  await page.reload();
  await expect(page.getByText("240問中 51–100")).toBeVisible();

  await page.goto("/");
  await page.getByRole("link", { name: "問題の管理" }).click();
  await expect(dropdown(page, "科目")).toHaveText(/AWS SAA/);
  await expect(page.getByText("240問中 51–100")).toBeVisible();
});

test("manage-loading：選び方を変えて読み込んでいる間は、行の形の枠を点滅させる", async ({
  page,
}) => {
  await resetPython();
  await openManage(page);
  // 返事を返さずに止めて、読み込み中の画面を撮る
  await page.route("/manage", async (route) => {
    if (!isServerAction(route.request())) await route.continue();
  });
  await choose(page, "Topic", "Decorators");
  await expect(page.getByTestId("questions-loading")).toBeVisible();
  await expect(page).toHaveScreenshot("manage-loading.png", { fullPage: true });
});

test("manage-error：読み込めなかったら帯と retry を出し、retry で出る", async ({
  page,
}) => {
  await resetPython();
  await openManage(page);
  await page.route("/manage", (route) =>
    isServerAction(route.request()) ? route.abort() : route.continue(),
  );
  await choose(page, "Topic", "Decorators");
  await expect(loadError(page)).toHaveText(/問題を読み込めませんでした。/);
  await expect(page).toHaveScreenshot("manage-error.png", { fullPage: true });

  await page.unrouteAll();
  await page.getByRole("button", { name: "もう一度読み込む" }).click();
  await expect(rows(page)).toHaveCount(3);
  await expect(loadError(page)).toHaveCount(0);
});

test("export Python で、Topic で絞っていても Subject の問題を python.json に保存する", async ({
  page,
}) => {
  await resetPython();
  await openManage(page);
  await choose(page, "Topic", "Decorators");
  await expect(rows(page)).toHaveCount(3);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Python を書き出す" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("python.json");
  // 中身の項目と並びは export.test.ts で確かめる。ここでは Subject の全部が入っていることだけを見る
  expect((await readJson(file)).questions).toHaveLength(10);
});

test("manage-export-error：書き出せなかったら、絞り込みの下に帯を出す", async ({
  page,
}) => {
  await resetPython();
  await openManage(page);
  await page.route("/manage", (route) =>
    isServerAction(route.request()) ? route.abort() : route.continue(),
  );
  await page.getByRole("button", { name: "Python を書き出す" }).click();
  await expect(loadError(page)).toHaveText(/Python を書き出せませんでした。/);
  await expect(rows(page)).toHaveCount(10);
  await expect(page).toHaveScreenshot("manage-export-error.png", {
    fullPage: true,
  });
});

function dialog(page: Page) {
  return page.getByRole("dialog");
}

test("manage-delete-subject：cancel と Esc と外側ではそのまま、delete で消えて次の Subject になる", async ({
  page,
}) => {
  await resetPython();
  await openManage(page);
  await page.getByRole("button", { name: "科目を削除" }).click();
  await expect(dialog(page)).toContainText(
    "5 の Topic と 10 問、その記録を削除します。元に戻せません。",
  );
  await expect(page).toHaveScreenshot("manage-delete-subject.png", {
    fullPage: true,
  });

  await page.keyboard.press("Escape");
  await expect(dialog(page)).toBeHidden();
  await page.getByRole("button", { name: "科目を削除" }).click();
  await page.mouse.click(5, 300);
  await expect(dialog(page)).toBeHidden();
  await page.getByRole("button", { name: "科目を削除" }).click();
  await dialog(page).getByRole("button", { name: "やめる" }).click();
  await expect(dialog(page)).toBeHidden();
  await expect(rows(page)).toHaveCount(10);

  await page.getByRole("button", { name: "科目を削除" }).click();
  await dialog(page).getByRole("button", { name: "削除する" }).click();
  await expect(dropdown(page, "科目")).toHaveText(/AWS SAA/);
  await expect(page.getByText("240問中 1–50")).toBeVisible();
  await dropdown(page, "科目").click();
  await expect(page.getByRole("option")).toHaveCount(3);
});

test("最後の Subject を消すと前の Subject、Subject が1つもなくなると0件の表示", async ({
  page,
}) => {
  await resetQuestions([
    { name: "Python", questions: many("py", 1) },
    { name: "Linux", questions: many("linux", 1) },
  ]);
  await openManage(page);
  await choose(page, "科目", "Linux");
  await page.getByRole("button", { name: "科目を削除" }).click();
  await expect(dialog(page)).toContainText(
    "1 の Topic と 1 問、その記録を削除します。元に戻せません。",
  );
  await dialog(page).getByRole("button", { name: "削除する" }).click();
  await expect(dropdown(page, "科目")).toHaveText(/Python/);

  // 最後の1問を消すと、Subject も消える
  await rows(page)
    .first()
    .getByRole("button", { name: "削除", exact: true })
    .click();
  await dialog(page).getByRole("button", { name: "削除する" }).click();
  await expect(page.getByText("まだ科目がありません。")).toBeVisible();
});

test("manage-delete-topic：All topics では Topic の delete を出さず、Topic を消すと All topics になる", async ({
  page,
}) => {
  await resetPython();
  await openManage(page);
  await expect(page.getByRole("button", { name: "Topic を削除" })).toHaveCount(
    0,
  );
  await choose(page, "Topic", "Typing");
  await expect(rows(page)).toHaveCount(1);
  await page.getByRole("button", { name: "Topic を削除" }).click();
  await expect(dialog(page)).toContainText(
    "1問と、その記録を削除します。元に戻せません。",
  );
  await page.keyboard.press("Escape");

  await choose(page, "Topic", "Decorators");
  await expect(rows(page)).toHaveCount(3);
  await page.getByRole("button", { name: "Topic を削除" }).click();
  await expect(dialog(page)).toContainText(
    "3問と、その記録を削除します。元に戻せません。",
  );
  await expect(page).toHaveScreenshot("manage-delete-topic.png", {
    fullPage: true,
  });
  await dialog(page).getByRole("button", { name: "削除する" }).click();
  await expect(dropdown(page, "Topic")).toHaveText(/すべての Topic/);
  await expect(rows(page)).toHaveCount(7);
});

test("manage-delete-question：1問を消す", async ({ page }) => {
  await resetPython();
  await openManage(page);
  await rows(page)
    .first()
    .getByRole("button", { name: "削除", exact: true })
    .click();
  await expect(dialog(page)).toContainText(
    "次のコードを実行したとき、出力されるものはどれか。",
  );
  await expect(page).toHaveScreenshot("manage-delete-question.png", {
    fullPage: true,
  });
  await dialog(page).getByRole("button", { name: "削除する" }).click();
  await expect(rows(page)).toHaveCount(9);
  await expect(page.getByText("k3f9a2")).toHaveCount(0);
});

test("1問を消して今のページが空になったら、前のページを出す", async ({
  page,
}) => {
  await resetQuestions([{ name: "Python", questions: many("py", 51) }]);
  await openManage(page);
  await page.getByRole("button", { name: "2ページ" }).click();
  await expect(page.getByText("51問中 51–51")).toBeVisible();
  await rows(page)
    .first()
    .getByRole("button", { name: "削除", exact: true })
    .click();
  await dialog(page).getByRole("button", { name: "削除する" }).click();
  await expect(page.getByText("50問中 1–50")).toBeVisible();
});

test("消している間は cancel と delete を押せず、Esc でも外側を押しても閉じない", async ({
  page,
}) => {
  await resetPython();
  await openManage(page);
  // 返事を返さずに止める
  await page.route("/manage", async (route) => {
    if (!isServerAction(route.request())) await route.continue();
  });
  await rows(page)
    .first()
    .getByRole("button", { name: "削除", exact: true })
    .click();
  await dialog(page).getByRole("button", { name: "削除する" }).click();
  await expect(
    dialog(page).getByRole("button", { name: "削除する" }),
  ).toBeDisabled();
  await expect(
    dialog(page).getByRole("button", { name: "やめる" }),
  ).toBeDisabled();
  // ブラウザは、操作のないまま続けた2回目の Esc を止めさせないことがあるので、2回押す
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toBeVisible();
  await page.mouse.click(5, 300);
  await expect(dialog(page)).toBeVisible();
});

test("manage-delete-error：消せなかったら、ダイアログの中に帯を出し、何も消さない", async ({
  page,
}) => {
  await resetPython();
  await openManage(page);
  await choose(page, "Topic", "Decorators");
  await expect(rows(page)).toHaveCount(3);
  await page.route("/manage", (route) =>
    isServerAction(route.request()) ? route.abort() : route.continue(),
  );
  await page.getByRole("button", { name: "Topic を削除" }).click();
  await dialog(page).getByRole("button", { name: "削除する" }).click();
  await expect(dialog(page).getByRole("alert")).toHaveText(
    "削除できませんでした。",
  );
  await expect(page).toHaveScreenshot("manage-delete-error.png", {
    fullPage: true,
  });

  // 閉じて開き直すと、帯は消えている
  await dialog(page).getByRole("button", { name: "やめる" }).click();
  await page.getByRole("button", { name: "Topic を削除" }).click();
  await expect(dialog(page).getByRole("alert")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(rows(page)).toHaveCount(3);
});

test("manage-flagged：flagged で印の付いた問題だけになり、Topic を変えても読み込み直しても残り、Subject を変えると外れる", async ({
  page,
}) => {
  await resetPython();
  await openManage(page);
  await flaggedButton(page).click();
  await expect(rows(page)).toHaveCount(2);
  await expect(
    page.getByRole("button", { name: "Python の不備を書き出す" }),
  ).toBeVisible();
  await expect(page).toHaveScreenshot("manage-flagged.png", { fullPage: true });

  await choose(page, "Topic", "Decorators");
  await expect(rows(page)).toHaveCount(1);
  await page.reload();
  await expect(rows(page)).toHaveCount(1);

  await flaggedButton(page).click();
  await expect(rows(page)).toHaveCount(3);
  await expect(
    page.getByRole("button", { name: "Python を書き出す" }),
  ).toBeVisible();

  await flaggedButton(page).click();
  await expect(rows(page)).toHaveCount(1);
  await choose(page, "科目", "AWS SAA");
  await expect(page.getByText("240問中 1–50")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "AWS SAA を書き出す" }),
  ).toBeVisible();
});

test("flagged を押すと1ページ目に戻り、unflag で今のページが空になったら前のページを出す", async ({
  page,
}) => {
  await resetQuestions([
    {
      name: "Python",
      questions: many("py", 51).map((q) => ({ ...q, flagged: true })),
    },
  ]);
  await openManage(page);
  await page.getByRole("button", { name: "2ページ" }).click();
  await expect(page.getByText("51問中 51–51")).toBeVisible();
  await flaggedButton(page).click();
  await expect(page.getByText("51問中 1–50")).toBeVisible();

  await page.getByRole("button", { name: "2ページ" }).click();
  await expect(page.getByText("51問中 51–51")).toBeVisible();
  await rows(page).first().getByRole("button", { name: "印を外す" }).click();
  await expect(page.getByText("50問中 1–50")).toBeVisible();
});

test("export flagged で、Topic で絞っていても Subject の印の付いた問題を python.json に保存する", async ({
  page,
}) => {
  await resetPython();
  await openManage(page);
  await flaggedButton(page).click();
  await expect(rows(page)).toHaveCount(2);
  await choose(page, "Topic", "Decorators");
  await expect(rows(page)).toHaveCount(1);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Python の不備を書き出す" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("python.json");
  expect((await readJson(file)).questions).toHaveLength(2);
});

test("manage-flagged-empty：Subject に印がなければ、0件の表示で export を出さない", async ({
  page,
}) => {
  await resetPython([], []);
  await openManage(page);
  await flaggedButton(page).click();
  await expect(
    page.getByText("Python に不備の問題はありません。"),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /書き出す$/ })).toHaveCount(0);
  await expect(page).toHaveScreenshot("manage-flagged-empty.png", {
    fullPage: true,
  });
});

test("flagged を Topic で絞って0件なら Topic の名前を出し、Subject のほかの Topic に印があれば export flagged を出す", async ({
  page,
}) => {
  await resetPython();
  await openManage(page);
  await flaggedButton(page).click();
  await expect(rows(page)).toHaveCount(2);
  await choose(page, "Topic", "Typing");
  await expect(
    page.getByText("Typing に不備の問題はありません。"),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Python の不備を書き出す" }),
  ).toBeVisible();
});

test("ふつうの一覧で unflag すると、行は残り unflag が消える", async ({
  page,
}) => {
  await resetPython();
  await openManage(page);
  await unflag(page, "p81xq0").click();
  await expect(unflag(page, "p81xq0")).toHaveCount(0);
  await expect(unflag(page, "c0y8u3")).toHaveCount(1);
  await expect(rows(page)).toHaveCount(10);
});

test("flagged の一覧で unflag すると行が消え、全部外すと0件の表示になる", async ({
  page,
}) => {
  await resetPython();
  await openManage(page);
  await flaggedButton(page).click();
  await expect(rows(page)).toHaveCount(2);
  await unflag(page, "p81xq0").click();
  await expect(rows(page)).toHaveCount(1);
  await unflag(page, "c0y8u3").click();
  await expect(
    page.getByText("Python に不備の問題はありません。"),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /書き出す$/ })).toHaveCount(0);
});

test("unflag できなかったら帯を出して印を残し、選び方を変えたときと、もう一度外せたときに消す", async ({
  page,
}) => {
  await resetPython();
  await openManage(page);
  async function failUnflag() {
    await page.route("/manage", (route) =>
      isServerAction(route.request()) ? route.abort() : route.continue(),
    );
    await unflag(page, "p81xq0").click();
    await expect(loadError(page)).toHaveText(/p81xq0 の印を外せませんでした。/);
    await expect(unflag(page, "p81xq0")).toHaveCount(1);
    await page.unrouteAll();
  }

  await failUnflag();
  await choose(page, "Topic", "Decorators");
  await expect(rows(page)).toHaveCount(3);
  await expect(loadError(page)).toHaveCount(0);

  await failUnflag();
  await unflag(page, "p81xq0").click();
  await expect(unflag(page, "p81xq0")).toHaveCount(0);
  await expect(loadError(page)).toHaveCount(0);
});

test("flagged の一覧で Topic を消すと、確認に Topic の全部の問題の数を出し、All topics の flagged のまま", async ({
  page,
}) => {
  await resetPython();
  await openManage(page);
  await flaggedButton(page).click();
  await expect(rows(page)).toHaveCount(2);
  await choose(page, "Topic", "Decorators");
  await expect(rows(page)).toHaveCount(1);
  await page.getByRole("button", { name: "Topic を削除" }).click();
  await expect(dialog(page)).toContainText(
    "3問と、その記録を削除します。元に戻せません。",
  );
  await dialog(page).getByRole("button", { name: "削除する" }).click();
  await expect(dropdown(page, "Topic")).toHaveText(/すべての Topic/);
  await expect(rows(page)).toHaveCount(1);
  await expect(
    page.getByRole("button", { name: "Python の不備を書き出す" }),
  ).toBeVisible();
});

// Home から Manage を開く。「戻る」で Home に移るかを見るため
async function openManageFromHome(page: Page) {
  await resetPython();
  await page.goto("/");
  await page.getByRole("link", { name: "問題の管理" }).click();
  await expect(rows(page).first()).toBeVisible();
}

test("削除の確認で「戻る」を押すと閉じるだけで、閉じてすぐ開き直しても同じ。閉じたあとは、1回の「戻る」で Home に移る", async ({
  page,
}) => {
  await openManageFromHome(page);
  const open = page.getByRole("button", { name: "科目を削除" });
  await open.click();
  await expect(dialog(page)).toBeVisible();
  await pressBack(page, { guarded: true });
  await expect(dialog(page)).toBeHidden();
  await expect(page).toHaveURL("/manage");

  // 履歴の移動が終わる前に開き直す。操作の間をあけないように、ページの中で続けて押す
  await open.click();
  await expect(dialog(page)).toBeVisible();
  await page.evaluate(async () => {
    const press = async (name: string) => {
      [...document.querySelectorAll("button")]
        .find((b) => (b.ariaLabel ?? b.textContent) === name)!
        .click();
      // React が描き直すのを待つ
      await new Promise<void>((resolve) => queueMicrotask(resolve));
    };
    for (let i = 0; i < 3; i++) {
      await press("やめる");
      await press("科目を削除");
    }
  });
  await expect(dialog(page)).toBeVisible();
  await pressBack(page, { guarded: true });
  await expect(dialog(page)).toBeHidden();
  await expect(page).toHaveURL("/manage");
  await expect(rows(page)).toHaveCount(10);

  await pressBack(page, { guarded: false });
  await expect(page).toHaveURL("/");
});

test("消している間は「戻る」を何度押しても閉じず、移らない。消し終わったあとは、1回の「戻る」で Home に移る", async ({
  page,
}) => {
  await openManageFromHome(page);
  let release = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("/manage", async (route) => {
    if (isServerAction(route.request())) await released;
    await route.continue();
  });
  await rows(page)
    .first()
    .getByRole("button", { name: "削除", exact: true })
    .click();
  const confirm = dialog(page).getByRole("button", { name: "削除する" });
  await confirm.click();
  await expect(confirm).toBeDisabled();
  await pressBack(page, { guarded: true });
  await pressBack(page, { guarded: true });
  await expect(dialog(page)).toBeVisible();
  await expect(confirm).toBeDisabled();
  await expect(page).toHaveURL("/manage");

  release();
  await expect(dialog(page)).toBeHidden();
  await expect(rows(page)).toHaveCount(9);
  await pressBack(page, { guarded: false });
  await expect(page).toHaveURL("/");
});
