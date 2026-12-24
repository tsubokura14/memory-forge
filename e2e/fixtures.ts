import { expect, type Page, test as base } from "@playwright/test";

// docs/design.md の「画面の画像を撮る・比べる仕組み」。ブラウザの日時と、サーバーの FIXED_NOW（playwright.config.ts）に使う
export const FIXED_NOW = "2026-01-15T09:00:00+09:00";

export const test = base.extend({
  // 2つめの引数をふつうの名前の use にすると、ESLint が React の use と取り違えて止めるので、名前を変えている
  page: async ({ page }, runTest) => {
    await page.clock.setFixedTime(new Date(FIXED_NOW));
    await runTest(page);
  },
});

// ページを y まで送っても、絵が画面のいちばん上に残っていることを確かめる
export async function expectBarStays(page: Page, y: number) {
  await page.evaluate((top) => window.scrollTo(0, top), y);
  // 送れるだけの長さがないと、残っているかがわからない
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  expect((await page.getByRole("banner").boundingBox())?.y).toBe(0);
}

export async function scrollTo(page: Page, y: number) {
  await page.evaluate((top) => window.scrollTo(0, top), y);
}

// ページを送った位置が y になる（y のまま動いていない）ことを確かめる
export async function expectScrollY(page: Page, y: number) {
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(y);
}

// 画面に見えている絵の高さ（画面の上から、絵の下の端まで）
export async function expectSceneHeight(page: Page, height: number) {
  await expect
    .poll(async () => {
      const box = (await page.getByRole("banner").boundingBox())!;
      return Math.round(box.y + box.height);
    })
    .toBe(height);
}

// 全体の画像を撮る前に、ページを一番上へ戻す（docs/design.md の「画面の画像を撮る・比べる仕組み」）
export async function scrollToTop(page: Page) {
  await page.evaluate(() => window.scrollTo(0, 0));
}

// 絵と紙の画面（src/components/scene/scene-layout.tsx）の全体の画像を比べる。
// 中身が画面より長いままで全体を撮ると、実際の画面では起きない写り方になるので、撮る間だけ画面の高さを中身の高さに広げる。
// 広い幅では、画面の高さで止めている絵が途中で切れる。スマホの幅では、下に固定したボタンが画像の途中に写る
export async function expectFullPage(page: Page, name: string) {
  await scrollToTop(page);
  const viewport = page.viewportSize()!;
  const height = await page.evaluate(
    () => document.documentElement.scrollHeight,
  );
  const grow = height > viewport.height;
  if (grow) await page.setViewportSize({ width: viewport.width, height });
  await expect(page).toHaveScreenshot(name, { fullPage: true });
  if (grow) await page.setViewportSize(viewport);
}

export function menuButton(page: Page) {
  return page.getByRole("button", { name: "メニュー" });
}

export function menuLink(page: Page, name: string) {
  return page.getByRole("banner").getByRole("link", { name, exact: true });
}

export async function openMenu(page: Page) {
  await menuButton(page).click();
  await expect(menuLink(page, "設定")).toBeVisible();
}

// 「戻る」を受け止める履歴（src/components/back-guard.ts）を、積み終えた・下ろし終えたところまで待つ。履歴の移動は、少しあとに終わるため
export async function waitForBackGuard(page: Page, guarded: boolean) {
  await expect
    .poll(() => page.evaluate(() => window.history.state?.backGuard === true))
    .toBe(guarded);
}

// 端末の「戻る」（ブラウザの戻る）を1回押す。guarded は、「戻る」を受け止めるところ（Solve・見直し・Manage の確認）か
export async function pressBack(page: Page, { guarded }: { guarded: boolean }) {
  await waitForBackGuard(page, guarded);
  await page.goBack();
}

// サーバーアクションの通信（next-action の付いた POST）だけを選ぶ
export function isServerAction(request: {
  method(): string;
  headers(): object;
}) {
  return request.method() === "POST" && "next-action" in request.headers();
}

export { expect, type Page };
