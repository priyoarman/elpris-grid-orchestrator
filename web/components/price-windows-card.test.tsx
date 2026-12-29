import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { PriceWindowsCard } from "./price-windows-card";

test("lists the cheapest and most expensive windows", () => {
  render(
    <PriceWindowsCard
      cheapest={[
        {
          duration: "1 hour",
          time: "Wed, 30 Dec · 03.00–04.00",
          price: "1,10 kr./kWh",
        },
        {
          duration: "3 hours",
          time: "Wed, 30 Dec · 02.00–05.00",
          price: "1,20 kr./kWh",
        },
      ]}
      priciest={[
        {
          duration: "1 hour",
          time: "Tue, 29 Dec · 18.00–19.00",
          price: "4,20 kr./kWh",
        },
      ]}
      note="Average total price, incl. VAT"
    />,
  );

  const [cheap, dear] = screen.getAllByRole("list");
  expect(within(cheap).getAllByRole("listitem")).toHaveLength(2);
  expect(within(cheap).getByText("Wed, 30 Dec · 02.00–05.00")).toBeDefined();
  expect(within(dear).getByText("4,20 kr./kWh")).toBeDefined();
  expect(screen.getByRole("heading", { name: "Most expensive" })).toBeDefined();
});
