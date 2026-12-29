import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { EmptyState } from "./empty-state";

test("says what's missing and offers the next step", () => {
  render(
    <EmptyState
      title="No devices yet"
      action={{ href: "/devices/new", label: "Add a device" }}
    >
      Add your car.
    </EmptyState>,
  );
  expect(screen.getByText("No devices yet")).toBeDefined();
  expect(screen.getByText("Add your car.")).toBeDefined();
  expect(
    screen.getByRole("link", { name: "Add a device" }).getAttribute("href"),
  ).toBe("/devices/new");
});
