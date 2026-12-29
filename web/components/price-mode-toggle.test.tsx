import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { PriceModeToggle } from "./price-mode-toggle";

test("marks the shown price and links to the other", () => {
  render(<PriceModeToggle mode="spot" />);

  const total = screen.getByRole("link", { name: "Total price" });
  const spot = screen.getByRole("link", { name: "Spot price" });
  expect(spot.getAttribute("aria-current")).toBe("true");
  expect(total.getAttribute("aria-current")).toBeNull();
  expect(total.getAttribute("href")).toBe("/");
  expect(spot.getAttribute("href")).toBe("/?price=spot");
});
