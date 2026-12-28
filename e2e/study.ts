import type { Page } from "@playwright/test";
import { expect, isServerAction } from "./fixtures";
import {
  insertAnswers,
  resetQuestions,
  type TestQuestion,
  testQuestion,
} from "./questions";

// Subject の画面（Setup・Solve・Result）のテストで、いっしょに使うデータと操作

// topic の問題を n 問作る。ID は topic の頭文字と番号
export function topicQuestions(topic: string, n: number): TestQuestion[] {
  return Array.from({ length: n }, (_, i) =>
    testQuestion(`${topic.slice(0, 3).toLowerCase()}${i + 1}`, { topic }),
  );
}

// Subject を入れ直し、答えた記録を入れ、その Setup を開いて、読み終えて動き出すのを待つ
export async function openSetup(
  page: Page,
  questions: TestQuestion[],
  records: { questionId: string; correct: boolean }[] = [],
) {
  const [id] = await resetQuestions([{ name: "Python", questions }]);
  if (records.length > 0) await insertAnswers(records);
  await page.goto(`/subjects/${id}`);
  await expect(page.getByTestId("setup-loading")).toHaveCount(0);
  await waitForStudy(page);
}

// Subject の画面が動き出すのを待つ。動き出す前は、押しても何も起きないことがある。
// 動き出すまでは全部のテーマの絵が入っていて、1つに減るのは、Study の useEffect のあと（React は、描き直す前に、残った effect を済ませる）。
// 前提：絵（ThemedArt）と Study が、同じ Suspense の中にある
export async function waitForStudy(page: Page) {
  await expect(page.locator("[data-art-theme]")).toHaveCount(1);
}

export function start(page: Page) {
  return page.getByRole("button", { name: /解きはじめる$/ });
}

// 「すべて」は「対象」と「問題数」の両方にあるので、選ぶものの組（radiogroup）の中で選ぶ
export function segment(
  page: Page,
  group: "対象" | "順番" | "問題数",
  name: string,
) {
  return page
    .getByRole("radiogroup", { name: group })
    .getByRole("radio", { name, exact: true });
}

export const fence = "```";

// 解く画面の問題（Decorators 10問。in order で、この順に出る）。
// 4問目はコードのある単一選択、5問目は複数選択、6問目は選択肢がコード
export const decorators: TestQuestion[] = [
  testQuestion("a1", {
    topic: "Decorators",
    choices: ["add", "wrapper"],
    correct: ["A"],
  }),
  testQuestion("a2", {
    topic: "Decorators",
    choices: ["add", "wrapper"],
    correct: ["A"],
  }),
  testQuestion("a3", {
    topic: "Decorators",
    choices: ["add", "wrapper"],
    correct: ["A"],
  }),
  testQuestion("k3f9a2", {
    topic: "Decorators",
    text: [
      "次のコードを実行したとき、出力されるものはどれか。",
      `${fence}python`,
      "def logger(func):",
      "    def wrapper(*args, **kwargs):",
      '        print(f"call {func.__name__}")',
      "        return func(*args, **kwargs)",
      "    return wrapper",
      "",
      "@logger",
      "def add(a, b):",
      "    return a + b",
      "",
      "print(add.__name__)",
      fence,
    ].join("\n"),
    choices: ["`add`", "`wrapper`", "`logger`", "`None`"],
    correct: ["B"],
    explanation: [
      '`@logger` を付けると、`add` は `logger` が返した `wrapper` に**置き換わる**。そのため `add.__name__` は `"wrapper"` になる。元の名前を残したいときは、`functools.wraps` を使う：',
      `${fence}python`,
      "from functools import wraps",
      "",
      "def logger(func):",
      "    @wraps(func)",
      "    def wrapper(*args, **kwargs):",
      "        # ...",
      fence,
      "",
      "> [!tip] 覚え方",
      "> デコレータを書くときは、内側のラッパーに `@wraps(func)` を付けると覚える。",
    ].join("\n"),
  }),
  testQuestion("p81xq0", {
    topic: "Decorators",
    type: "multiple",
    text: "`functools.wraps` について、正しいものをすべて選べ。",
    choices: [
      "元の関数の `__name__` と `__doc__` を、ラッパーにコピーする。",
      "ラッパーの `__wrapped__` に、元の関数を入れる。",
      "ラッパーの実行が速くなる。",
      "いちばん外側のデコレータにしなければならない。",
    ],
    correct: ["A", "B"],
  }),
  testQuestion("m2v7c4", {
    topic: "Decorators",
    text: 'デコレータを付けたあとも `add.__name__` が `"add"` のままになる `logger` はどれか。',
    choices: [
      [
        `${fence}python`,
        "def logger(func):",
        "    def wrapper(*args, **kwargs):",
        "        return func(*args, **kwargs)",
        "    return wrapper",
        fence,
      ].join("\n"),
      [
        `${fence}python`,
        "from functools import wraps",
        "",
        "def logger(func):",
        "    @wraps(func)",
        "    def wrapper(*args, **kwargs):",
        "        return func(*args, **kwargs)",
        "    return wrapper",
        fence,
      ].join("\n"),
      [
        `${fence}python`,
        "def logger(func):",
        "    wrapper = lambda *a, **k: func(*a, **k)",
        "    return wrapper",
        fence,
      ].join("\n"),
      [
        "ラッパーの名前を手で付け直す：",
        `${fence}python`,
        "def logger(func):",
        "    def wrapper(*args, **kwargs):",
        "        return func(*args, **kwargs)",
        "    wrapper.__name__ = func.__name__",
        "    return wrapper",
        fence,
      ].join("\n"),
    ],
    correct: ["B"],
  }),
  testQuestion("a7", {
    topic: "Decorators",
    choices: ["add", "wrapper"],
    correct: ["A"],
  }),
  testQuestion("a8", {
    topic: "Decorators",
    choices: ["add", "wrapper"],
    correct: ["A"],
  }),
  testQuestion("a9", {
    topic: "Decorators",
    choices: ["add", "wrapper"],
    correct: ["A"],
  }),
  testQuestion("k3f9a2-last", {
    topic: "Decorators",
    text: "最後の問題。",
    choices: ["add", "wrapper", "logger", "None"],
    correct: ["B"],
  }),
];

// Decorators・in order・10 を選んで start し、1問目が出るのを待つ
export async function startDecorators(page: Page, questions = decorators) {
  await openSetup(page, questions);
  await page.getByRole("radio", { name: "Decorators" }).click();
  await start(page).click();
  await expect(page.getByText("1 / 10", { exact: true })).toBeVisible();
}

export function choice(page: Page, letter: string) {
  return page.getByRole("button", { name: new RegExp(`^${letter}\\b`) });
}

export function button(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true });
}

export async function answer(page: Page, ...letters: string[]) {
  for (const letter of letters) await choice(page, letter).click();
  await button(page, "答え合わせする").click();
  await expect(button(page, "解説を見る")).toBeVisible();
}

// 選ばずに答え合わせの確認を開き、「答え合わせする」で答える
export async function answerUnselected(page: Page) {
  await button(page, "答え合わせする").click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "答え合わせする" })
    .click();
  await expect(page.getByText(/^不正解。答えは /)).toBeVisible();
}

// 次の問題へ進む。最後の問題では Result に移る
export async function next(page: Page) {
  await page.getByRole("button", { name: /^(次の問題へ|結果を見る)/ }).click();
}

// 3問を答えて（2問正解・1問不正解）、何も選んでいない4問目（k3f9a2）まで進める
export async function toFourthUnselected(page: Page, questions = decorators) {
  await startDecorators(page, questions);
  await answer(page, "A");
  await next(page);
  await answer(page, "A");
  await next(page);
  await answer(page, "B");
  await next(page);
  await expect(page.getByText("4 / 10", { exact: true })).toBeVisible();
}

// 4問目で B を選んだところまで進める
export async function toFourth(page: Page, questions = decorators) {
  await toFourthUnselected(page, questions);
  await choice(page, "B").click();
}

// 「不備」を押して旗を付ける・外し、保存が通って見た目が変わるのを待つ
export async function flag(page: Page) {
  await button(page, "不備").click();
  await expect(button(page, "不備")).toHaveAttribute("aria-pressed", "true");
}

export async function unflag(page: Page) {
  await button(page, "不備").click();
  await expect(button(page, "不備")).toHaveAttribute("aria-pressed", "false");
}

// Result の「間違えた問題」の行
export function missedRows(page: Page) {
  return page.getByRole("list", { name: "間違えた問題" }).getByRole("button");
}

// 1つだけ A を選んだ答えは、2回目からサーバーに送らず、1回目の返事を使い回す。たくさんの問題を、速く解くため。
// 前提：A が正解で、解説がどの問題も同じ。使い回した答えは記録に残らない
export async function reuseCorrectAnswer(page: Page) {
  let saved: { status: number; contentType: string; body: Buffer } | undefined;
  await page.route(/\/subjects\/\d+$/, async (route) => {
    const request = route.request();
    if (
      !isServerAction(request) ||
      !/^\[\d+,\["A"\]\]$/.test(request.postData() ?? "")
    )
      return route.continue();
    if (!saved) {
      const response = await route.fetch();
      saved = {
        status: response.status(),
        contentType: response.headers()["content-type"],
        body: await response.body(),
      };
    }
    return route.fulfill(saved);
  });
}

// サーバーアクションの通信を失敗させる。書体の通信を送った直後に横取りを始めると、その応答が来ないままになり、
// 画像を撮れないので、先に書体を読み終えるのを待つ
export async function failActions(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.route(/\/subjects\/\d+$/, (route) =>
    isServerAction(route.request()) ? route.abort() : route.continue(),
  );
}
