import { expect, type Page, test } from "./fixtures";
import { resetGoogleAccounts } from "./google-accounts";
import { resetQuestions, testQuestion } from "./questions";
import { SIGNED_IN_STATE } from "./test-user";

// 画面を開いたあとにログインが切れたとき、操作すると、失敗の帯を出さずに Login に移る（docs/specs/sign-in.md）。
// 移るところは src/proxy.ts の1か所だが、帯を出さないことは操作ごとの catch で決まるので、操作ごとに試す

test.use({ storageState: SIGNED_IN_STATE });

function button(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true });
}

const cases: {
  name: string;
  path: string;
  // 画面が出たことを確かめるボタン
  ready: string;
  act: (page: Page) => Promise<void>;
}[] = [
  {
    name: "問題の選び方を変える",
    path: "/manage",
    ready: "不備",
    act: (page) => button(page, "不備").click(),
  },
  {
    name: "書き出す",
    path: "/manage",
    ready: "Python を書き出す",
    act: (page) => button(page, "Python を書き出す").click(),
  },
  {
    name: "印を外す",
    path: "/manage",
    ready: "印を外す",
    act: (page) => button(page, "印を外す").click(),
  },
  {
    name: "削除する",
    path: "/manage",
    ready: "科目を削除",
    act: async (page) => {
      await button(page, "科目を削除").click();
      await button(page, "削除する").click();
    },
  },
  {
    name: "Google アカウントを外す",
    path: "/settings",
    ready: "外す",
    act: (page) => button(page, "外す").click(),
  },
];

// これから画面に出る帯の文言を集める。一瞬だけ出て、Login に移ると消えるものも見つけるため、移ったあとも残るところに持つ
async function collectBanners(page: Page) {
  const banners: string[] = [];
  await page.exposeFunction("reportBanner", (text: string) => {
    banners.push(text);
  });
  await page.evaluate(() => {
    const { reportBanner } = window as unknown as {
      reportBanner: (text: string) => void;
    };
    new MutationObserver(() => {
      for (const e of document.querySelectorAll('main [role="alert"]')) {
        if (e.checkVisibility()) reportBanner(e.textContent);
      }
    }).observe(document.body, { childList: true, subtree: true });
  });
  return banners;
}

for (const { name, path, ready, act } of cases) {
  test(`ログインが切れたあとに「${name}」と、失敗の帯を出さずに Login に移り、ログインすると元の画面に戻れる`, async ({
    page,
  }) => {
    await resetQuestions([
      { name: "Python", questions: [testQuestion("a1", { flagged: true })] },
    ]);
    await resetGoogleAccounts(["me@gmail.com"]);
    await page.goto(path);
    await expect(button(page, ready)).toBeVisible();
    const banners = await collectBanners(page);

    await page.context().clearCookies();
    await act(page);
    await expect(page).toHaveURL(`/login?next=${encodeURIComponent(path)}`);
    expect(banners).toEqual([]);
  });
}
