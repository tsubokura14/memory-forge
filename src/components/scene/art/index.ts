import type { SceneTheme } from "@/components/scene-theme";
import { mountain } from "./mountain";
import { night } from "./night";
import { sea } from "./sea";
import { train } from "./train";
import type { ThemeArt } from "./types";

const arts: Partial<Record<SceneTheme, ThemeArt>> = {
  night,
  sea,
  mountain,
  train,
};

// まだ絵のないテーマは、一晩の旅で出す
export function artOf(theme: SceneTheme): ThemeArt {
  return arts[theme] ?? night;
}
