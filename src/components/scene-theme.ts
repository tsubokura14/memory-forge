// 選べるテーマ（絵と色）。設定に並ぶ順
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
