// 明るさ（docs/design.md の「テーマと明るさ」）。選んだ値を読み書きし、<html> の data-theme を付ける処理は、ここにだけ書く

export const BRIGHTNESS_KEY = "theme";

// 選んだ値と OS の設定から、data-theme を付ける。
// layout.tsx の <head> のスクリプトに toString() で文字列にして埋めるので、この関数の外のもの（import や BRIGHTNESS_KEY）を中で使わない
function applyBrightness(key: string) {
  try {
    const saved = localStorage.getItem(key);
    const dark =
      saved === "dark" ||
      (saved !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.setAttribute(
      "data-theme",
      dark ? "dark" : "light",
    );
  } catch {
    // localStorage が使えないときは、何も付けず明るい画面のまま出す
  }
}

export type Brightness = "system" | "light" | "dark";

// 何も入っていない・知らない値のときは system とみなす。
// applyBrightness にも同じ読み方があるが、あちらは文字列にして埋めるので、この関数を呼べない
export function readBrightness(): Brightness {
  try {
    const saved = localStorage.getItem(BRIGHTNESS_KEY);
    return saved === "light" || saved === "dark" ? saved : "system";
  } catch {
    return "system";
  }
}

// storage イベントはほかのタブでしか起きないので、同じ画面で書いたことは自分で知らせる
const listeners = new Set<() => void>();

export function subscribeBrightness(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

// 選んだ値を覚え、その場で data-theme を付け直す
export function setBrightness(brightness: Brightness) {
  try {
    localStorage.setItem(BRIGHTNESS_KEY, brightness);
  } catch {
    // 覚えられなくても、今の画面の明るさだけは変えない（下で付け直すと、覚えていない値で決まる）
    return;
  }
  applyBrightness(BRIGHTNESS_KEY);
  listeners.forEach((listener) => listener());
}

// 画面を描く前に動かすスクリプト。OS の設定が変わったときと、ほかのタブで選び直したときも付け直す。
// どちらも、覚えている値から決め直すだけなので、明るさに関わらない変化で動いても同じ値になる
export function brightnessScript() {
  return `(function(){var apply=${applyBrightness.toString()};var key=${JSON.stringify(BRIGHTNESS_KEY)};apply(key);matchMedia("(prefers-color-scheme: dark)").addEventListener("change",function(){apply(key)});addEventListener("storage",function(){apply(key)})})()`;
}
