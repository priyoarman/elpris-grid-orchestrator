import { render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { MainNav } from "./main-nav";

// usePathname only works inside a running Next.js app, so we fake it.
const pathname = vi.hoisted(() => ({ current: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.current }));

beforeEach(() => {
  pathname.current = "/";
});

test("shows a link to every page", () => {
  render(<MainNav />);

  const labels = screen.getAllByRole("link").map((link) => link.textContent);
  expect(labels).toEqual([
    "Dashboard",
    "Prices",
    "Devices",
    "Schedule",
    "Settings",
  ]);
});

test("marks only the open page as current", () => {
  pathname.current = "/prices";
  render(<MainNav />);

  const current = screen.getAllByRole("link", { current: "page" });
  expect(current.map((link) => link.textContent)).toEqual(["Prices"]);
});
