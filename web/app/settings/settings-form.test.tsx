import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import type { GridCompany } from "@/lib/domain";
import { SettingsForm } from "./settings-form";

// The real action runs on the server; the form test doesn't need it.
vi.mock("./actions", () => ({ saveSettingsAction: vi.fn() }));

const companies: GridCompany[] = [
  { id: "n1", name: "N1", zone: "DK1" },
  { id: "trefor", name: "TREFOR El-net", zone: "DK1" },
  { id: "radius", name: "Radius Elnet", zone: "DK2" },
];

function options() {
  return screen
    .getAllByRole("option")
    .map((o) => (o as HTMLOptionElement).textContent);
}

test("shows the saved settings", () => {
  render(
    <SettingsForm
      settings={{ zone: "DK1", gridCompanyId: "trefor", includeVat: false }}
      companies={companies}
    />,
  );

  expect(screen.getByRole("radio", { name: /DK1/ })).toHaveProperty(
    "checked",
    true,
  );
  expect(screen.getByRole("combobox")).toHaveProperty("value", "trefor");
  expect(screen.getByRole("checkbox")).toHaveProperty("checked", false);
});

test("only offers grid companies in the chosen zone", () => {
  render(
    <SettingsForm
      settings={{ zone: "DK2", gridCompanyId: "radius", includeVat: true }}
      companies={companies}
    />,
  );
  expect(options()).toEqual(["Radius Elnet"]);

  fireEvent.click(screen.getByRole("radio", { name: /DK1/ }));

  expect(options()).toEqual(["N1", "TREFOR El-net"]);
  expect(screen.getByRole("combobox")).toHaveProperty("value", "n1");
});
