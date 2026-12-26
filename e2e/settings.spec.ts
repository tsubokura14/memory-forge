import type { Page } from "@playwright/test";
import { expect, expectFullPage, isServerAction, test } from "./fixtures";
import { resetGoogleAccounts } from "./google-accounts";
import { expectSea } from "./scene-theme";
import { SIGNED_IN_STATE, TEST_USER } from "./test-user";

test.use({ storageState: SIGNED_IN_STATE });

test.beforeEach(async () => {
  await resetGoogleAccounts();
});

// 帯。Next.js が画面の移動を読み上げるために置く role="alert" の部品は、main の外にあるので含めない
function banner(page: Page) {
  return page.getByRole("main").getByRole("alert");
}

// /settings へのサーバーアクションの通信を、返事を返さずに止める（abort なら失敗させる）
async function holdServerActions(page: Page, mode: "hold" | "abort") {
  await page.route(
    (url) => url.pathname === "/settings",
    async (route) => {
      if (!isServerAction(route.request())) return route.continue();
      if (mode === "abort") return route.abort();
      // hold：返事を返さない
    },
  );
}

function sceneTheme(page: Page, name: string) {
  return page
    .getByRole("radiogroup", { name: "テーマ" })
    .getByRole("radio", { name, exact: true });
}

// 設定を開き、あとから流し込まれる Google アカウントの面まで出るのを待つ。待たないと、面が出る前の高さで画像を撮ることがある
async function openSettings(page: Page) {
  await page.goto("/settings");
  await expect(page.getByText(TEST_USER.email)).toBeVisible();
}

test("settings-default", async ({ page }) => {
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "設定" })).toBeVisible();
  await expect(
    page.getByRole("radio", { name: "端末に合わせる" }),
  ).toBeChecked();
  await expect(sceneTheme(page, "一晩の旅")).toBeChecked();
  // 自分の Google アカウントがいちばん上に出て、外せない
  await expect(page.getByText(TEST_USER.email)).toBeVisible();
  await expect(
    page.getByRole("button", { name: "外す", exact: true }),
  ).toHaveCount(0);
  await expectFullPage(page, "settings-default.png");
});

test("settings-default-mobile：スマホの幅では、明るさのボタンを枠の幅いっぱいに並べる。320px でも1行に収まる", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto("/settings");
  await expect(page.getByText(TEST_USER.email)).toBeVisible();
  await expectFullPage(page, "settings-default-mobile.png");

  await page.setViewportSize({ width: 320, height: 664 });
  const picker = page.getByRole("radiogroup", { name: "明るさ" });
  for (const name of ["端末に合わせる", "ライト", "ダーク"]) {
    // 文字の高さ（折り返すと2行分になる）と、文字がボタンからはみ出していないこと
    const { lines, overflow } = await picker
      .getByRole("radio", { name })
      .evaluate((radio) => {
        const button = radio.closest("label")!;
        const range = document.createRange();
        range.selectNodeContents(button.lastChild!);
        const lineHeight = parseFloat(getComputedStyle(button).lineHeight);
        return {
          lines: Math.round(range.getBoundingClientRect().height / lineHeight),
          overflow: button.scrollWidth > button.clientWidth,
        };
      });
    expect(lines).toBe(1);
    expect(overflow).toBe(false);
  }
  // ボタンの並びが、画面の幅からはみ出していない
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});

test("settings-sea：テーマを押すと、それだけが選ばれ、その場で絵と色が変わる。読み込み直しても残る", async ({
  page,
}) => {
  await openSettings(page);
  await sceneTheme(page, "海の旅").click();
  await expect(sceneTheme(page, "海の旅")).toBeChecked();
  await expect(sceneTheme(page, "一晩の旅")).not.toBeChecked();
  await expectSea(page);
  await expectFullPage(page, "settings-sea.png");

  await page.reload();
  await expectSea(page);
  await expect(sceneTheme(page, "海の旅")).toBeChecked();
});

test("settings-sea-dark：テーマと明るさは、別々に選べる", async ({ page }) => {
  await openSettings(page);
  await page.getByRole("radio", { name: "ダーク" }).click();
  await sceneTheme(page, "海の旅").click();
  await expectSea(page);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("radio", { name: "ダーク" })).toBeChecked();
  await expectFullPage(page, "settings-sea-dark.png");

  await page.getByRole("radio", { name: "ライト" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(sceneTheme(page, "海の旅")).toBeChecked();
  await expectSea(page);
});

test("テーマは、Tab で選んでいるものに移り、矢印キーで選べる", async ({
  page,
}) => {
  await page.goto("/settings");
  await expect(sceneTheme(page, "一晩の旅")).toBeChecked();
  await page.getByRole("button", { name: "メニュー" }).focus();
  await page.keyboard.press("Tab");
  await expect(sceneTheme(page, "一晩の旅")).toBeFocused();

  await page.keyboard.press("ArrowRight");
  await expect(sceneTheme(page, "海の旅")).toBeFocused();
  await expect(sceneTheme(page, "海の旅")).toBeChecked();
  await expectSea(page);
});

test("明るさは、Tab で選んでいるものに移り、矢印キーで選べる", async ({
  page,
}) => {
  await openSettings(page);
  await sceneTheme(page, "一晩の旅").focus();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("radio", { name: "端末に合わせる" }),
  ).toBeFocused();

  await page.keyboard.press("ArrowLeft");
  const dark = page.getByRole("radio", { name: "ダーク" });
  await expect(dark).toBeFocused();
  await expect(dark).toBeChecked();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("settings-dark：dark を押すと、その場で暗くなる", async ({ page }) => {
  await openSettings(page);
  await page.getByRole("radio", { name: "ダーク" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expectFullPage(page, "settings-dark.png");
});

test("light を押すと、OS が暗くても、その場で明るくなる", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/settings");
  await page.getByRole("radio", { name: "ライト" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("選んだ値を覚えていて、読み直しても暗く、dark が選ばれている", async ({
  page,
}) => {
  await page.goto("/settings");
  await page.getByRole("radio", { name: "ダーク" }).click();

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("radio", { name: "ダーク" })).toBeChecked();
});

test("settings-linked：unlink を押すとその行が消え、足したものを全部外すと自分の Google アカウントだけが残る", async ({
  page,
}) => {
  await resetGoogleAccounts(["me@gmail.com", "me.work@gmail.com"]);
  await openSettings(page);
  await expectFullPage(page, "settings-linked.png");

  const unlinks = page.getByRole("button", { name: "外す", exact: true });
  await unlinks.first().click();
  await expect(page.getByText("me@gmail.com", { exact: true })).toBeHidden();
  await expect(page.getByText("me.work@gmail.com")).toBeVisible();

  await unlinks.first().click();
  await expect(page.getByText("me.work@gmail.com")).toBeHidden();
  await expect(unlinks).toHaveCount(0);
  await expect(page.getByText(TEST_USER.email)).toBeVisible();

  // 読み直しても戻らない（データベースから消えている）
  await page.reload();
  await expect(page.getByText("me.work@gmail.com")).toBeHidden();
});

test("settings-unlinking：外している間は、押した行のボタンが unlinking… になって押せない", async ({
  page,
}) => {
  await resetGoogleAccounts(["me@gmail.com", "me.work@gmail.com"]);
  await holdServerActions(page, "hold");
  await page.goto("/settings");
  await page.getByRole("button", { name: "外す", exact: true }).first().click();

  await expect(
    page.getByRole("button", { name: "外しています…" }),
  ).toBeDisabled();
  await expectFullPage(page, "settings-unlinking.png");
});

test("settings-unlink-error：外せなかったら、行を残して帯を出す", async ({
  page,
}) => {
  await resetGoogleAccounts(["me@gmail.com", "me.work@gmail.com"]);
  await holdServerActions(page, "abort");
  await page.goto("/settings");
  await page.getByRole("button", { name: "外す", exact: true }).first().click();

  await expect(banner(page)).toHaveText(
    "Google アカウントを外せませんでした。もう一度試してください。",
  );
  await expect(page.getByText("me@gmail.com", { exact: true })).toBeVisible();
  await expectFullPage(page, "settings-unlink-error.png");
});

test("settings-linking：Google に移るまでの間は、link google account が linking… になって押せない", async ({
  page,
}) => {
  await holdServerActions(page, "hold");
  await page.goto("/settings");
  await page
    .getByRole("button", { name: "Google アカウントを紐づける" })
    .click();

  await expect(
    page.getByRole("button", { name: "紐づけています…" }),
  ).toBeDisabled();
  await expectFullPage(page, "settings-linking.png");
});

test("settings-link-error：紐づけに失敗して戻ってくると、帯を出す", async ({
  page,
}) => {
  // Google から戻ってきたときの URL（Better Auth が error を付ける）を直接開く
  await page.goto("/settings?error=invalid_code");

  await expect(banner(page)).toHaveText(
    "Google アカウントを紐づけられませんでした。もう一度試してください。",
  );
  await expectFullPage(page, "settings-link-error.png");
});
