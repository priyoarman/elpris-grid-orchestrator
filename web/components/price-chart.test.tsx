import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { buildChartData } from "@/lib/chart";
import { mockSpotPrices } from "@/lib/mock/spot-prices";
import { PriceChart } from "./price-chart";

const data = buildChartData(
  [
    {
      label: "Today",
      points: mockSpotPrices("DK1", "2026-12-29"),
      priceOf: (p) => p.spotDkkPerKwh,
    },
  ],
  new Date("2026-12-29T11:00:00Z"), // 12.00 Copenhagen = slot 48
);

function renderChart() {
  render(<PriceChart data={data} title="Spot price" unit="kr./kWh" />);
  return screen.getByRole("group", { name: /Spot price/ });
}

const announced = () =>
  document.querySelector('[aria-live="polite"]')?.textContent;

test("the table view lists every slot", () => {
  renderChart();
  const table = screen.getByRole("table");
  // 96 slots + the header row
  expect(within(table).getAllByRole("row")).toHaveLength(97);
});

test("focusing the chart starts at 'now' and arrow keys move by one slot", () => {
  const plot = renderChart();

  fireEvent.focus(plot);
  expect(announced()).toContain("12.00–12.15");

  fireEvent.keyDown(plot, { key: "ArrowRight" });
  expect(announced()).toContain("12.15–12.30");

  fireEvent.keyDown(plot, { key: "Home" });
  expect(announced()).toContain("00.00–00.15");

  fireEvent.keyDown(plot, { key: "ArrowLeft" }); // can't go before the first slot
  expect(announced()).toContain("00.00–00.15");

  fireEvent.keyDown(plot, { key: "End" });
  expect(announced()).toContain("23.45–00.00");
});

test("leaving the chart hides the readout", () => {
  const plot = renderChart();
  fireEvent.focus(plot);
  fireEvent.blur(plot);
  expect(announced()).toBe("");
});

test("shows 'Now' and the y axis labels", () => {
  renderChart();
  expect(screen.getByText("Now")).toBeDefined();
  for (const t of data.yTicks) {
    expect(screen.getByText(t.label)).toBeDefined();
  }
});

test("shaded windows get a legend, so colour is not the only clue", () => {
  const { container } = render(
    <PriceChart
      data={data}
      title="Spot price"
      unit="kr./kWh"
      highlights={[
        { from: 8, to: 20, kind: "cheap", label: "Cheapest 3 hours" },
        {
          from: 68,
          to: 80,
          kind: "expensive",
          label: "Most expensive 3 hours",
        },
      ]}
    />,
  );

  expect(screen.getByText("Cheapest 3 hours")).toBeDefined();
  expect(screen.getByText("Most expensive 3 hours")).toBeDefined();
  const bands = container.querySelectorAll("rect");
  expect(bands).toHaveLength(2);
  expect(bands[0].getAttribute("x")).toBe("8");
  expect(bands[0].getAttribute("width")).toBe("12");
});

test("device lanes line up with the chart's time axis", () => {
  const { container } = render(
    <PriceChart
      data={data}
      title="Spot price"
      unit="kr./kWh"
      lanes={[{ label: "Car", from: 24, to: 36, detail: "Runs 06.00–09.00" }]}
    />,
  );

  expect(screen.getByText("Car")).toBeDefined();
  expect(screen.getByText(": Runs 06.00–09.00")).toBeDefined(); // for screen readers
  // 96 slots: slot 24 is 25 % along, 12 slots wide is 12.5 %.
  const bar = container.querySelector<HTMLElement>("li .bg-chart-line");
  expect(bar?.style.left).toBe("25%");
  expect(bar?.style.width).toBe("12.5%");
});
