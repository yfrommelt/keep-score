import { expect, test } from "vitest";
import { ticks } from "../../src/ticks";

test("covers the range with round steps", () => {
  expect(ticks(0, 115)).toEqual([0, 50, 100, 150]);
  expect(ticks(-12, 8)).toEqual([-15, -10, -5, 0, 5, 10]);
});

test("uses whole steps for small ranges and accepts a flat range", () => {
  expect(ticks(0, 2)).toEqual([0, 1, 2]);
  expect(ticks(0, 0)).toEqual([0, 1]);
});
