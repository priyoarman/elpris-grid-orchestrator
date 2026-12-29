import { render } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { AutoRefresh } from "./auto-refresh";

const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

beforeEach(() => {
  vi.useFakeTimers();
  refresh.mockClear();
});
afterEach(() => vi.useRealTimers());

test("refreshes just after each new 15-minute slot starts", () => {
  vi.setSystemTime(new Date("2026-12-29T13:10:00Z")); // 5 min before 13:15
  render(<AutoRefresh />);

  vi.advanceTimersByTime(5 * 60 * 1000);
  expect(refresh).not.toHaveBeenCalled(); // waits 1 s into the new slot

  vi.advanceTimersByTime(1000);
  expect(refresh).toHaveBeenCalledTimes(1);

  vi.advanceTimersByTime(15 * 60 * 1000);
  expect(refresh).toHaveBeenCalledTimes(2);
});

test("stops when the page is left", () => {
  vi.setSystemTime(new Date("2026-12-29T13:10:00Z"));
  const { unmount } = render(<AutoRefresh />);
  unmount();

  vi.advanceTimersByTime(60 * 60 * 1000);
  expect(refresh).not.toHaveBeenCalled();
});
