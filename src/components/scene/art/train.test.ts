import { expect, test } from "vitest";
import { carWidth } from "./train";

// 問題の間は、幅 390 の絵で 334 / 問題の数
test("車両の幅は、10問までは決めた幅で、11・12問では隣と重ならないように縮む", () => {
  expect(carWidth(1)).toBe(30);
  expect(carWidth(10)).toBe(30);
  expect(carWidth(11)).toBeLessThan(334 / 11);
  expect(carWidth(12)).toBeLessThan(334 / 12);
});

test("13問からは先頭の車両だけなので、決めた幅に戻す", () => {
  expect(carWidth(13)).toBe(30);
});
