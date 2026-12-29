import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { DatePicker } from "./date-picker";

const props = {
  date: "2026-12-01",
  previous: "2026-11-30",
  next: "2026-12-02",
  max: "2026-12-30",
  keep: { price: "spot" },
};

test("previous and next keep the price choice", () => {
  render(<DatePicker {...props} />);
  expect(
    screen.getByRole("link", { name: /Previous day/ }).getAttribute("href"),
  ).toBe("/prices?price=spot&date=2026-11-30");
  expect(
    screen.getByRole("link", { name: /Next day/ }).getAttribute("href"),
  ).toBe("/prices?price=spot&date=2026-12-02");
});

test("the form sends the date and keeps the price choice", () => {
  const { container } = render(<DatePicker {...props} />);
  const input = screen.getByLabelText("Date") as HTMLInputElement;
  expect(input.value).toBe("2026-12-01");
  expect(input.max).toBe("2026-12-30");
  expect(
    container.querySelector<HTMLInputElement>('input[type="hidden"]')?.value,
  ).toBe("spot");
});

test("no 'next day' on the last day with prices", () => {
  render(<DatePicker {...props} date="2026-12-30" />);
  expect(screen.queryByRole("link", { name: /Next day/ })).toBeNull();
});
