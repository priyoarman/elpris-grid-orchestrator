import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { SavingsCard } from "./savings-card";

test("shows the saving, both costs and a rough month", () => {
  render(
    <SavingsCard
      summary={{ planned: 9, straightAway: 26, saved: 17, perMonth: 510 }}
    />,
  );
  expect(screen.getByText("17,00 kr.")).toBeDefined();
  expect(
    screen.getByText(/costs 9,00 kr\. instead of 26,00 kr\./),
  ).toBeDefined();
  expect(screen.getByText(/About 510 kr\. a month/)).toBeDefined();
});

test("says so when there is nothing to save", () => {
  render(
    <SavingsCard
      summary={{ planned: 9, straightAway: 9, saved: 0, perMonth: 0 }}
    />,
  );
  expect(screen.getByText(/already run at their cheapest times/)).toBeDefined();
});
