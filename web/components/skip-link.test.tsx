import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

// The root layout loads Google fonts; tests don't need real ones.
vi.mock("next/font/google", () => ({
  Geist: () => ({ variable: "font-sans" }),
  Geist_Mono: () => ({ variable: "font-mono" }),
}));
vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

test("the first link on every page skips to the main content", async () => {
  const { default: RootLayout } = await import("@/app/layout");
  // The layout renders <html>; render its <body> content into the test page.
  render(<RootLayout>page</RootLayout>, {
    container: document.documentElement,
  });

  const links = screen.getAllByRole("link");
  expect(links[0].textContent).toBe("Skip to content");
  expect(links[0].getAttribute("href")).toBe("#main");
  expect(document.getElementById("main")?.tagName).toBe("MAIN");
});
