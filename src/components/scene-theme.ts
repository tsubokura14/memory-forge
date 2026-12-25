import { readAppColors } from "@/server/app-colors";

// テーマ（絵と色。docs/design.md の「テーマと明るさ」）。選んだ値を読み書きし、<html> の data-scene-theme と
// 上の帯の色を付ける処理は、ここにだけ書く

const SCENE_THEME_KEY = "scene-theme";

// 選べるテーマ。設定に並ぶ順。色は src/styles/tokens.css の同じ名前の区切り
export const sceneThemes = [
  { value: "night", label: "一晩の旅" },
  { value: "sea", label: "海の旅" },
  { value: "mountain", label: "山の旅" },
  { value: "train", label: "雪の夜汽車" },
  { value: "space", label: "星の海" },
  { value: "sakura", label: "桜の川" },
  { value: "desert", label: "砂漠の気球" },
  { value: "forest", label: "森のともしび" },
  { value: "lighthouse", label: "灯台の岬" },
  { value: "festival", label: "祭りの夜" },
] as const;

export type SceneTheme = (typeof sceneThemes)[number]["value"];

// data-scene-theme と、上の帯の色を付ける。bars は、テーマの名前ごとの帯の色。ない名前なら night にする。
// layout.tsx の <head> のスクリプトに toString() で文字列にして埋めるので、この関数の外のものを中で使わない
function applySceneTheme(name: string | null, bars: Record<string, string>) {
  const known = name !== null && Object.hasOwn(bars, name) ? name : "night";
  document.documentElement.setAttribute("data-scene-theme", known);
  let meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute("name", "theme-color");
    document.head.append(meta);
  }
  meta.setAttribute("content", bars[known]);
}

// 覚えられないブラウザでも選んだものが出るように、localStorage ではなく、付けた値を読む
export function readSceneTheme(): SceneTheme {
  const name = document.documentElement.getAttribute("data-scene-theme");
  return sceneThemes.find(({ value }) => value === name)?.value ?? "night";
}

// storage イベントはほかのタブでしか起きないので、同じ画面で選んだことは自分で知らせる
const listeners = new Set<() => void>();

// ほかのタブで選んだときは、<head> のスクリプトが先に登録していて data-scene-theme を付け直したあとに、listener が呼ばれる
export function subscribeSceneTheme(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

// 選んだテーマを覚え、その場で絵と色を変える
export function setSceneTheme(sceneTheme: SceneTheme) {
  try {
    localStorage.setItem(SCENE_THEME_KEY, sceneTheme);
  } catch {
    // 覚えられなくても、今の画面だけは変える。読み込み直すと一晩の旅に戻る
  }
  applySceneTheme(sceneTheme, readAppColors().bar);
  listeners.forEach((listener) => listener());
}

// 画面を描く前に動かすスクリプト。ほかのタブで選び直したときも付け直す。
// ほかの値（明るさなど）が変わっただけでは付け直さない。覚えられないブラウザで選んだテーマを、一晩の旅に戻さないため
export function sceneThemeScript(bars: Record<string, string>) {
  return `(function(){var apply=${applySceneTheme.toString()};var key=${JSON.stringify(SCENE_THEME_KEY)};var bars=${JSON.stringify(bars)};function load(){var name=null;try{name=localStorage.getItem(key)}catch(e){}apply(name,bars)}load();addEventListener("storage",function(e){if(e.key===key||e.key===null)load()})})()`;
}
