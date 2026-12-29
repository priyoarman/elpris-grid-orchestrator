import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { CurrentPriceCard } from "./current-price-card";

// Testing Library turns the non-breaking space into a normal one before
// comparing, so we write a normal space. (money.test.ts checks the real one.)

const base = {
  title: "Total price right now",
  zone: "DK2" as const,
  price: 1.25,
  includeVat: true,
  start: new Date("2026-12-29T13:15:00Z"),
  end: new Date("2026-12-29T13:30:00Z"),
  level: "cheap" as const,
};

test("shows the price, Copenhagen time range, zone and VAT", () => {
  render(<CurrentPriceCard {...base} nextPrice={1.5} />);

  expect(screen.getByText("1,25 kr./kWh")).toBeDefined();
  expect(screen.getByText(/14\.15–14\.30/)).toBeDefined();
  expect(screen.getByText(/DK2 East Denmark/)).toBeDefined();
  expect(screen.getByText(/incl\. VAT/)).toBeDefined();
  expect(screen.getByText("Cheap for today")).toBeDefined();
  expect(screen.getByText("1,50 kr./kWh")).toBeDefined();
});

test("says excl. VAT and hides 'next' when there is no next slot", () => {
  render(<CurrentPriceCard {...base} includeVat={false} level="expensive" />);

  expect(screen.getByText(/excl\. VAT/)).toBeDefined();
  expect(screen.getByText("Expensive for today").className).toContain(
    "text-price-expensive",
  );
  expect(screen.queryByText(/Next 15 minutes/)).toBeNull();
});

test("lists the breakdown with the total last", () => {
  render(
    <CurrentPriceCard
      {...base}
      breakdown={[
        { label: "Spot price", value: 0.7 },
        { label: "Grid tariff (Radius Elnet)", value: 0.41 },
        { label: "Total", value: 1.11 },
      ]}
    />,
  );

  const terms = screen.getAllByRole("term").map((t) => t.textContent);
  expect(terms).toEqual(["Spot price", "Grid tariff (Radius Elnet)", "Total"]);
  expect(screen.getByText("Total").parentElement?.className).toContain(
    "font-semibold",
  );
  expect(screen.getByText("1,11 kr./kWh")).toBeDefined();
});
