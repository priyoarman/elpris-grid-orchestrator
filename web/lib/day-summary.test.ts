import { expect, test } from "vitest";
import type { PricePoint } from "@/lib/domain";
import { summarizeDay } from "./day-summary";

const points: PricePoint[] = [3, 1, 4, 1, 5].map((spot, i) => ({
  zone: "DK1",
  start: new Date(Date.UTC(2026, 11, 28, 23, i * 15)),
  spotDkkPerKwh: spot,
}));
const spot = (p: PricePoint) => p.spotDkkPerKwh;

test("average, lowest and highest, with when they happen", () => {
  const s = summarizeDay(points, spot);
  expect(s?.average).toBe(2.8);
  expect(s?.lowest).toEqual({ price: 1, start: points[1].start }); // first of the two 1s
  expect(s?.highest).toEqual({ price: 5, start: points[4].start });
});

test("uses the price function it is given", () => {
  expect(summarizeDay(points, (p) => spot(p) * 2)?.average).toBe(5.6);
});

test("an empty day has no summary", () => {
  expect(summarizeDay([], spot)).toBeNull();
});
