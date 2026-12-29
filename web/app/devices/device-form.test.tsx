import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import type { Device } from "@/lib/domain";
import { DeviceForm } from "./device-form";

vi.mock("./actions", () => ({ saveDeviceAction: vi.fn() }));
vi.mock("next/link", () => ({
  default: (props: { href: string; children: React.ReactNode }) => (
    <a href={props.href}>{props.children}</a>
  ),
}));

const car: Device = {
  id: "abc",
  name: "Car",
  kind: "ev",
  powerKw: 11,
  runMinutes: 210,
  window: { from: "22:00", until: "07:00" },
};

const value = (label: string) =>
  (screen.getByLabelText(label) as HTMLInputElement).value;

test("a new device starts with an overnight window", () => {
  render(<DeviceForm />);
  expect(value("Name")).toBe("");
  expect(value("From")).toBe("22:00");
  expect(value("Until")).toBe("07:00");
  expect(screen.getByRole("button", { name: "Add device" })).toBeDefined();
});

test("editing fills in the device and sends its id", () => {
  const { container } = render(<DeviceForm device={car} />);
  expect(value("Name")).toBe("Car");
  expect(value("Type")).toBe("ev");
  expect(value("Power (kW)")).toBe("11");
  expect(value("Run time (hours)")).toBe("3.5");
  expect(
    container.querySelector<HTMLInputElement>('input[name="id"]')?.value,
  ).toBe("abc");
  expect(screen.getByRole("button", { name: "Save changes" })).toBeDefined();
});
