import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { PageHeader } from "./page-header";

test("shows the title as the page heading and the description", () => {
  render(<PageHeader title="Prices" description="Price history" />);

  expect(
    screen.getByRole("heading", { level: 1, name: "Prices" }),
  ).toBeDefined();
  expect(screen.getByText("Price history")).toBeDefined();
});
