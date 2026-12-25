import { type SceneTheme, sceneThemes } from "@/components/scene-theme";
import {
  expect,
  expectSceneHeight,
  FIXED_NOW,
  menuButton,
  openMenu,
  type Page,
  scrollTo,
  test,
} from "./fixtures";
import {
  insertAnswers,
  questionFile,
  resetQuestions,
  type TestQuestion,
  testQuestion,
} from "./questions";
import { expectSceneReadable } from "./scene-text";
import {
  answer,
  answerUnselected,
  button,
  fence,
  flag,
  missedRows,
  next,
  start,
} from "./study";
import { SIGNED_IN_STATE } from "./test-user";

// 全画面で、絵の上の文字が読める明るさの差か（受け入れ条件の「全画面」）と、320px の幅で横にはみ出さないかを確かめる。
// 画面を開き直すと長くかかるので、1つの画面を開いたまま、テーマ・明るさ・幅を変えてまとめて測る

const LONG_SUBJECT =
  "AWS Certified Solutions Architect Associate の模擬試験と、間違えやすい問題のまとめ";
const LONG_TOPIC =
  "Amazon Virtual Private Cloud とハイブリッド接続（Direct Connect・Site-to-Site VPN）";
const WIDE_CODE = [
  `${fence}python`,
  'print("この行は、320px の画面よりも、390px の画面よりも、ずっと長い。", end="")',
  fence,
].join("\n");

// 長い名前と、横に長いコードを、問題文・選択肢・解説に入れた問題。正解は A
function longQuestions(count: number): TestQuestion[] {
  return Array.from({ length: count }, (_, i) =>
    testQuestion(`long-question-${i}`, {
      topic: LONG_TOPIC,
      text: `次のコードの出力はどれか。\n${WIDE_CODE}`,
      choices: [WIDE_CODE, "None", "エラー"],
      correct: ["A"],
      explanation: `出力は次のとおり。\n${WIDE_CODE}`,
    }),
  );
}

const PHONE = { width: 390, height: 844 };
// 送ると絵が低くなるスマホの幅。幅で絵の大きさが変わり、文字の後ろに来るものも変わるので、
// よくある幅・大きめのスマホ・いちばん広い幅（639px）で測る
const PHONE_WIDTHS = [390, 430, 639];
const DESKTOP = { width: 1280, height: 720 };

const ALL_THEMES = sceneThemes.map(({ value }) => value);
const NIGHT_ONLY: SceneTheme[] = ["night"];

// ほかのタブで選んだときと同じ知らせを送り、開いたまま絵と色を変える
async function switchSceneTheme(page: Page, theme: SceneTheme) {
  await page.evaluate((name) => {
    localStorage.setItem("scene-theme", name);
    dispatchEvent(new StorageEvent("storage", { key: "scene-theme" }));
  }, theme);
  await expect(
    page.locator(`[data-art-theme="${theme}"] [data-scene-art]:visible`),
  ).toHaveCount(1);
}

// テーマごとに check を呼び、終わったら一晩の旅に戻す
async function forEachTheme(
  page: Page,
  themes: SceneTheme[],
  check: (theme: SceneTheme) => Promise<void>,
) {
  for (const theme of themes) {
    await switchSceneTheme(page, theme);
    await check(theme);
  }
  await switchSceneTheme(page, "night");
}

// ライトとダークで、それぞれの大きさのときの絵の上を、テーマごとに測る
async function expectReadable(
  page: Page,
  screen: string,
  { sizes = [PHONE, DESKTOP], themes = ALL_THEMES } = {},
) {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await expect(page.locator("html")).toHaveAttribute(
      "data-theme",
      colorScheme,
    );
    for (const size of sizes) {
      await page.setViewportSize(size);
      await forEachTheme(page, themes, (theme) =>
        expectSceneReadable(
          page,
          `${theme} ${screen} ${colorScheme} ${size.width}x${size.height}`,
        ),
      );
    }
  }
  await page.emulateMedia({ colorScheme: "light" });
}

// スマホの幅で、送って低くなったところを測る。送れる長さを作るため、画面の高さを低くする
async function expectReadableShrunk(page: Page, screen: string) {
  for (const width of PHONE_WIDTHS) {
    await page.setViewportSize({ width, height: 320 });
    await scrollTo(page, 400);
    await expectSceneHeight(page, 88);
    await forEachTheme(page, ALL_THEMES, async (theme) => {
      const label = `${theme} ${screen} ${width} 低いとき`;
      await expectSceneReadable(page, label);
      // 一晩の旅は、最初と最後のほうで月が紙に隠れる（docs/specs/solve.md）
      if (theme !== "night") await expectHereVisible(page, label);
    });
    await scrollTo(page, 0);
  }
}

// 今いる場所の絵が、画面の上の端と紙に隠れずに見えること。道のいちばん低いところでは足元（旗の台など）が紙にかかるので、半分より多く見えればよい。
// 絵に今いる場所のない画面では、何もしない
async function expectHereVisible(page: Page, label: string) {
  const here = page.getByTestId("trail-here");
  if ((await here.count()) === 0) return;
  const box = (await here.boundingBox())!;
  const paper = (await page.locator("[data-scene-edge]").boundingBox())!;
  const shown = Math.min(box.y + box.height, paper.y) - Math.max(box.y, 0);
  expect
    .soft(shown / box.height, `${label} 今いる場所の見える割合`)
    .toBeGreaterThan(0.5);
}

async function useNarrow(page: Page) {
  await page.setViewportSize({ width: 320, height: 640 });
}

// ページと、浮かせて重ねるもの（メニュー・ダイアログ）が、320px の画面からはみ出していないこと
async function expectNarrow(page: Page, state: string) {
  const right = await page.evaluate(() => {
    const floating = document.querySelectorAll(
      "dialog[open], header .shadow-popover",
    );
    return Math.max(
      document.documentElement.scrollWidth,
      ...[...floating].flatMap((e) => {
        const box = e.getBoundingClientRect();
        // 左にはみ出した分は、右と同じ向きの大きさに直す
        return [box.right, 320 - box.left];
      }),
    );
  });
  expect.soft(right, state).toBeLessThanOrEqual(320);
}

async function expectNarrowMenu(page: Page, state: string) {
  await openMenu(page);
  await expectNarrow(page, `${state}のメニュー`);
  await menuButton(page).click();
}

// 横に長いコードは、コードの中だけが横に送れる
async function expectCodeScrolls(page: Page, count: number) {
  const scrolls = await page
    .locator("main pre:visible")
    .evaluateAll((list) => list.map((e) => e.scrollWidth > e.clientWidth));
  expect(scrolls).toEqual(Array.from({ length: count }, () => true));
}

test("ログインは、320px でもはみ出さない（絵の上に文字はない）", async ({
  page,
}) => {
  await useNarrow(page);
  await page.goto("/login?error=access_denied");
  await expect(
    page.getByRole("button", { name: "Google でログインする" }),
  ).toBeVisible();
  await expectNarrow(page, "ログイン");
});

test.describe("ログインしているとき", () => {
  test.use({ storageState: SIGNED_IN_STATE });

  function daysAgo(n: number) {
    return new Date(new Date(FIXED_NOW).getTime() - n * 86_400_000);
  }

  test("ホーム", async ({ page }) => {
    test.setTimeout(180_000);
    const subjects = [LONG_SUBJECT, "Python", "Linux", "SQL"].map(
      (name, i) => ({ name, questions: [testQuestion(`s${i}`)] }),
    );
    // 昨日まで1,000日続いていて、今日はまだ
    await resetQuestions(subjects);
    await insertAnswers(
      Array.from({ length: 1000 }, (_, i) => ({
        questionId: "s0",
        correct: true,
        answeredAt: daysAgo(i + 1),
      })),
    );
    await page.goto("/");
    await expect(page.getByTestId("streak")).toHaveText(/日連続今日はまだ$/);
    await expectReadable(page, "ホーム（今日はまだ）");
    await expectReadableShrunk(page, "ホーム（今日はまだ）");
    await useNarrow(page);
    await expectNarrow(page, "ホーム");
    await expectNarrowMenu(page, "ホーム");

    // 3日前だけ答えたので0日。線だけの炎が並ぶ
    await resetQuestions(subjects);
    await insertAnswers([
      { questionId: "s0", correct: true, answeredAt: daysAgo(3) },
    ]);
    await page.goto("/");
    await expect(page.getByTestId("streak")).toHaveText(/始まります$/);
    await expectReadable(page, "ホーム（0日）");
    await useNarrow(page);
    await expectNarrow(page, "ホーム（0日）");
  });

  test("解く準備・解く・結果・見直し", async ({ page }) => {
    test.setTimeout(600_000);
    const [id] = await resetQuestions([
      { name: LONG_SUBJECT, questions: longQuestions(12) },
    ]);
    await page.goto(`/subjects/${id}`);
    await expect(page.getByTestId("setup-loading")).toHaveCount(0);
    await page
      .getByRole("radio", { name: "すべて", exact: true })
      .last()
      .click();
    // 640px は、絵がいちばん狭く、科目の名前がいちばん下まで続く。375x553 は、低い絵にする画面
    await expectReadable(page, "解く準備", {
      sizes: [
        PHONE,
        DESKTOP,
        { width: 640, height: 720 },
        { width: 375, height: 553 },
      ],
    });
    await useNarrow(page);
    await expectNarrow(page, "解く準備");
    await expectNarrowMenu(page, "解く準備");

    await start(page).click();
    await expect(page.getByText("1 / 12", { exact: true })).toBeVisible();
    // 640〜1023px では、数が2行目になる
    await expectReadable(page, "解く", {
      sizes: [
        PHONE,
        { width: 640, height: 720 },
        { width: 1023, height: 720 },
        DESKTOP,
      ],
    });
    await expectReadableShrunk(page, "解く 1問目");
    await useNarrow(page);
    await expectNarrow(page, "解く");
    await expectCodeScrolls(page, 2);
    await button(page, "やめる").click();
    await expectNarrow(page, "途中でやめますか？");
    await button(page, "続ける").click();
    await button(page, "答え合わせする").click();
    await expectNarrow(page, "選ばずに答え合わせしますか？");
    await button(page, "選択に戻る").click();
    await flag(page);
    await expectNarrow(page, "不備");
    await answerUnselected(page);
    await expectNarrow(page, "答えたあと");
    await button(page, "解説を見る").click();
    await expectNarrow(page, "解説");
    await expectCodeScrolls(page, 1);
    await next(page);

    // 今いる場所としるしは、問題が進むごとに動くので、数の後ろに来るところがないかを全部の問題で見る
    for (let i = 2; i <= 12; i++) {
      await expect(page.getByText(`${i} / 12`, { exact: true })).toBeVisible();
      for (const width of PHONE_WIDTHS) {
        await page.setViewportSize({ width, height: 844 });
        await forEachTheme(page, ALL_THEMES, (theme) =>
          expectSceneReadable(page, `${theme} 解く ${i}問目 ${width}`),
        );
      }
      await expectReadableShrunk(page, `解く ${i}問目`);
      await answer(page, i % 2 ? "A" : "B");
      await next(page);
    }

    // 450〜639px では、2行の見出しが丸に近づく
    await expectReadable(page, "結果", {
      sizes: [
        PHONE,
        { width: 450, height: 844 },
        { width: 639, height: 844 },
        { width: 640, height: 720 },
        DESKTOP,
      ],
    });
    await useNarrow(page);
    await expectNarrow(page, "結果");
    await expectNarrowMenu(page, "結果");

    await missedRows(page).first().click();
    await expect(button(page, "結果に戻る")).toBeVisible();
    await expectReadable(page, "見直し");
    await expectReadableShrunk(page, "見直し");
    await useNarrow(page);
    await expectNarrow(page, "見直し");
  });

  // 13問からは、しるしがなくなり、祭りの夜では進んだ割合までちょうちんが灯る。
  // 100問を解くと長くかかるので、数が3桁のときは、文字だけを書き換えて測る
  test("問題が多いときの解く画面", async ({ page }) => {
    test.setTimeout(300_000);
    const [id] = await resetQuestions([
      { name: "Python", questions: longQuestions(13) },
    ]);
    await page.goto(`/subjects/${id}`);
    await expect(page.getByTestId("setup-loading")).toHaveCount(0);
    await page
      .getByRole("radio", { name: "すべて", exact: true })
      .last()
      .click();
    await start(page).click();
    for (let i = 1; i <= 13; i++) {
      await expect(page.getByText(`${i} / 13`, { exact: true })).toBeVisible();
      if ([1, 7, 13].includes(i)) {
        await expectReadableProgress(page, `13問の ${i}問目`);
        const restore = await showThreeDigits(page);
        await expectReadableProgress(page, `13問の ${i}問目（3桁）`);
        await restore();
      }
      if (i === 13) break;
      await answer(page, i % 2 ? "A" : "B");
      await next(page);
    }
  });

  async function expectReadableProgress(page: Page, screen: string) {
    for (const width of PHONE_WIDTHS) {
      await page.setViewportSize({ width, height: 844 });
      await forEachTheme(page, ALL_THEMES, (theme) =>
        expectSceneReadable(page, `${theme} ${screen} ${width}`),
      );
    }
    await expectReadableShrunk(page, screen);
  }

  // 絵の上の数を、どれも3桁にする。戻り値を呼ぶと元に戻す
  async function showThreeDigits(page: Page) {
    const texts = await page.getByRole("banner").evaluateHandle((header) => {
      const walker = document.createTreeWalker(header, NodeFilter.SHOW_TEXT);
      const found: { node: Text; data: string }[] = [];
      while (walker.nextNode()) {
        const node = walker.currentNode as Text;
        if (!/^\d+$/.test(node.data)) continue;
        found.push({ node, data: node.data });
        node.data = "100";
      }
      return found;
    });
    return () =>
      texts.evaluate((list) =>
        list.forEach(({ node, data }) => (node.data = data)),
      );
  }

  test("問題の管理・取り込み・設定", async ({ page }) => {
    test.setTimeout(120_000);
    const stored = longQuestions(2);
    await resetQuestions([
      {
        name: LONG_SUBJECT,
        questions: [{ ...stored[0], flagged: true }, stored[1]],
      },
    ]);
    await page.goto("/manage");
    await expect(button(page, "科目を削除")).toBeVisible();
    // 取り込みと設定は、絵と見出しの置き方が同じなので、ほかのテーマはここだけで測る
    await expectReadable(page, "問題の管理");
    await useNarrow(page);
    await expectNarrow(page, "問題の管理");
    await expectNarrowMenu(page, "問題の管理");
    for (const label of ["科目", "Topic"]) {
      const dropdown = button(page, label);
      await dropdown.click();
      await expectNarrow(page, `${label}のプルダウン`);
      if (label === "Topic") {
        await page.getByRole("option", { name: LONG_TOPIC }).click();
        await expect(button(page, "Topic を削除")).toBeVisible();
      } else {
        await dropdown.click();
      }
    }
    for (const open of [
      button(page, "Topic を削除"),
      button(page, "削除").first(),
    ]) {
      await open.click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await expectNarrow(page, "削除の確認");
      await page
        .getByRole("dialog")
        .getByRole("button", { name: "やめる" })
        .click();
    }

    await page.goto("/manage/import");
    await expect(page.getByRole("heading", { name: "取り込み" })).toBeVisible();
    await expectReadable(page, "取り込み", { themes: NIGHT_ONLY });
    await useNarrow(page);
    await expectNarrow(page, "取り込み");
    await expectNarrowMenu(page, "取り込み");
    const choose = (questions: TestQuestion[]) =>
      page.getByTestId("file-input").setInputFiles({
        name: "aws-certified-solutions-architect-associate-long-file-name.json",
        mimeType: "application/json",
        buffer: Buffer.from(questionFile(LONG_SUBJECT, questions)),
      });
    await choose([{ ...stored[0], explanation: "" }]);
    await expect(button(page, "別のファイルを選ぶ")).toBeVisible();
    await expectNarrow(page, "取り込みの誤り");
    await button(page, "別のファイルを選ぶ").click();
    await choose([{ ...stored[0], text: `${stored[0].text}\n変えた。` }]);
    await expect(button(page, "すべて取り込む")).toBeVisible();
    await expectNarrow(page, "取り込む前の確認");
    await button(page, "すべて取り込む").click();
    await expect(page.getByText(/に取り込みました/)).toBeVisible();
    await expectNarrow(page, "取り込んだあと");

    await page.goto("/settings");
    await expect(
      page.getByRole("button", { name: "Google アカウントを紐づける" }),
    ).toBeVisible();
    await expectReadable(page, "設定", { themes: NIGHT_ONLY });
    await useNarrow(page);
    await expectNarrow(page, "設定");
    await expectNarrowMenu(page, "設定");
  });
});
