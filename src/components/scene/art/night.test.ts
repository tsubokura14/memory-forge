import { expect, test } from "vitest";
import { nightRoad } from "./night";

// 左の端 x = 28、真ん中 x = 195、右の端 x = 362。y は端で 0.78、真ん中で 0.78 - 0.42
test("一晩の旅の道は、端が低く、真ん中がいちばん高い", () => {
  expect(nightRoad(0).x).toBeCloseTo(28);
  expect(nightRoad(0).y).toBeCloseTo(0.78);
  expect(nightRoad(0.5).x).toBeCloseTo(195);
  expect(nightRoad(0.5).y).toBeCloseTo(0.36);
  expect(nightRoad(1).x).toBeCloseTo(362);
  expect(nightRoad(1).y).toBeCloseTo(0.78);
});
