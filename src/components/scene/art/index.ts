import type { SceneTheme } from "@/components/scene-theme";
import { desert } from "./desert";
import { festival } from "./festival";
import { forest } from "./forest";
import { lighthouse } from "./lighthouse";
import { mountain } from "./mountain";
import { night } from "./night";
import { sakura } from "./sakura";
import { sea } from "./sea";
import { space } from "./space";
import { train } from "./train";
import type { ThemeArt } from "./types";

export const arts: Record<SceneTheme, ThemeArt> = {
  night,
  sea,
  mountain,
  train,
  space,
  sakura,
  desert,
  forest,
  lighthouse,
  festival,
};
