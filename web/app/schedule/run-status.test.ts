import { expect, test } from "vitest";
import { runStatus } from "./run-status";

const start = new Date("2026-12-29T11:30:00Z"); // 12.30 Copenhagen
const end = new Date("2026-12-29T13:00:00Z"); // 14.00

test("past, running and upcoming runs", () => {
  expect(runStatus(start, end, new Date("2026-12-29T13:39:00Z"))).toBe(
    "Ran Tue, 29 Dec · 12.30–14.00",
  );
  expect(runStatus(start, end, new Date("2026-12-29T12:00:00Z"))).toBe(
    "Running now until 14.00",
  );
  expect(runStatus(start, end, new Date("2026-12-29T09:00:00Z"))).toBe(
    "Runs Tue, 29 Dec · 12.30–14.00",
  );
});
