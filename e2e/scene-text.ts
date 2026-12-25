import { expect, type Page } from "./fixtures";

// 絵の上の文字とアイコンの明るさの差（WCAG のコントラスト比）を、描いた絵の色から計算する。
// 紙の上の文字は、トークンの値だけで決まるので src/styles/tokens.test.ts で確かめる

type Item = {
  text: string;
  // 画面の左上からの位置
  box: { left: number; top: number; right: number; bottom: number };
  // 0〜255 の3つと、濃さ
  color: [number, number, number, number];
  // 要る明るさの差
  need: number;
};

// 絵の上に見えている文字（1文字ずつ）とアイコンが、どれも読める明るさの差かを確かめる
export async function expectSceneReadable(page: Page, label: string) {
  const items = await page.getByRole("banner").evaluate(collectItems);
  expect(items.length, label).toBeGreaterThan(0);

  // 文字を消して、文字の後ろの色だけを撮る（中の要素は、visibility を引き継いで消える）
  const style = await page.addStyleTag({
    content:
      "header > :not([data-scene-window], [data-scene-edge]) { visibility: hidden !important } [data-scene-shade], [data-scene-veil] { visibility: visible !important }",
  });
  // 文字のあるところだけを撮る（画面の全体を撮ると長くかかる）
  const left = Math.floor(Math.min(...items.map(({ box }) => box.left)));
  const top = Math.floor(Math.min(...items.map(({ box }) => box.top)));
  const clip = {
    x: left,
    y: top,
    width: Math.ceil(Math.max(...items.map(({ box }) => box.right))) - left,
    height: Math.ceil(Math.max(...items.map(({ box }) => box.bottom))) - top,
  };
  const png = (await page.screenshot({ clip })).toString("base64");
  await style.evaluate((e) => (e as Element).remove());

  const measured = await page.evaluate(measure, {
    png,
    items,
    origin: { left, top },
  });
  const low = measured.filter(({ ratio, need }) => ratio < need);
  expect
    .soft(
      low.map(({ text, ratio, need }) => `${text} ${ratio.toFixed(2)}/${need}`),
      label,
    )
    .toEqual([]);
}

function collectItems(header: Element): Item[] {
  const items: Item[] = [];

  // 見えている範囲。隠れた分（2行より先の文字など）を除く。薄くして消したものも、見えていない
  function visible(element: Element, rect: DOMRect) {
    const box = {
      left: Math.max(rect.left, 0),
      top: Math.max(rect.top, 0),
      right: Math.min(rect.right, innerWidth),
      bottom: Math.min(rect.bottom, innerHeight),
    };
    let opacity = 1;
    for (let e: Element | null = element; e; e = e.parentElement) {
      const style = getComputedStyle(e);
      opacity *= Number(style.opacity);
      if (style.overflow !== "visible" && style.overflow !== "") {
        const clip = e.getBoundingClientRect();
        box.left = Math.max(box.left, clip.left);
        box.top = Math.max(box.top, clip.top);
        box.right = Math.min(box.right, clip.right);
        box.bottom = Math.min(box.bottom, clip.bottom);
      }
    }
    if (box.right <= box.left || box.bottom <= box.top || opacity === 0)
      return null;
    const shown = (box.right - box.left) * (box.bottom - box.top);
    return shown >= (rect.width * rect.height) / 2 ? { box, opacity } : null;
  }

  function add(text: string, element: Element, rect: DOMRect, need: number) {
    const shown = visible(element, rect);
    if (!shown) return;
    const color = getComputedStyle(element).color;
    const [r, g, b, a = 1] = (color.match(/^rgba?\((.+)\)$/)?.[1] ?? "")
      .split(",")
      .map(Number);
    if (b === undefined) throw new Error(`Unexpected color ${color}.`);
    const { box, opacity } = shown;
    items.push({ text, box, color: [r, g, b, a * opacity], need });
  }

  const walker = document.createTreeWalker(header, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const element = node.parentElement!;
    const { fontSize, fontWeight } = getComputedStyle(element);
    const size = parseFloat(fontSize);
    const large = size >= 24 || (size >= 18.66 && Number(fontWeight) >= 700);
    for (let i = 0; i < node.length; i++) {
      if (!node.data[i].trim()) continue;
      const range = document.createRange();
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const rect = range.getBoundingClientRect();
      const around = `${node.data.slice(Math.max(i - 4, 0), i)}[${node.data[i]}]`;
      const at = `(${Math.round(rect.left)},${Math.round(rect.top)})`;
      add(around + at, element, rect, large ? 3 : 4.5);
    }
  }
  for (const icon of header.querySelectorAll('svg[viewBox="0 0 24 24"]')) {
    const rect = icon.getBoundingClientRect();
    const at = `(${Math.round(rect.left)},${Math.round(rect.top)})`;
    add(`アイコン${at}`, icon, rect, 3);
  }
  return items;
}

// 1つの文字の後ろでも色が違うので、点ごとに計算し、低いほうから 1/4 のところの値にする。
// いちばん低い点にしないのは、星やしるしの点が文字の端にかかっただけなら、残りの部分で読めるため
async function measure({
  png,
  items,
  origin,
}: {
  png: string;
  items: Item[];
  // 画像の左上の、画面での位置
  origin: { left: number; top: number };
}) {
  const response = await fetch(`data:image/png;base64,${png}`);
  const bitmap = await createImageBitmap(await response.blob());
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const context = canvas.getContext("2d")!;
  context.drawImage(bitmap, 0, 0);

  function luminance(rgb: number[]) {
    const [r, g, b] = rgb.map((byte) => {
      const c = byte / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  return items.map(({ text, box, color, need }) => {
    const left = Math.floor(box.left);
    const top = Math.floor(box.top);
    const { data } = context.getImageData(
      left - origin.left,
      top - origin.top,
      Math.max(Math.ceil(box.right) - left, 1),
      Math.max(Math.ceil(box.bottom) - top, 1),
    );
    const ratios: number[] = [];
    for (let i = 0; i < data.length; i += 4) {
      const ground = [data[i], data[i + 1], data[i + 2]];
      const front = ground.map(
        (c, k) => color[k] * color[3] + c * (1 - color[3]),
      );
      const [a, b] = [luminance(front), luminance(ground)];
      ratios.push((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05));
    }
    ratios.sort((a, b) => a - b);
    return { text, need, ratio: ratios[Math.floor(ratios.length / 4)] };
  });
}
