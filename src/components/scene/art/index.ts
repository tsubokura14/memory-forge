import type { SceneTheme } from "@/components/scene-theme";
import { night } from "./night";
import type { ThemeArt } from "./types";

const arts: Partial<Record<SceneTheme, ThemeArt>> = { night };

// まだ絵のないテーマは、一晩の旅で出す
export function artOf(theme: SceneTheme): ThemeArt {
  return arts[theme] ?? night;
}
