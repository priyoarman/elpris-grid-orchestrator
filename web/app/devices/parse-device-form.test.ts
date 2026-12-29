import { describe, expect, test } from "vitest";
import { parseDeviceForm } from "./parse-device-form";

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

const car = {
  name: "  Car ",
  kind: "ev",
  powerKw: "11",
  runHours: "3.5",
  from: "22:00",
  until: "07:00",
};

describe("parseDeviceForm", () => {
  test("turns the form into a device", () => {
    expect(parseDeviceForm(form(car))).toEqual({
      ok: true,
      device: {
        name: "Car",
        kind: "ev",
        powerKw: 11,
        runMinutes: 210, // 3.5 hours
        window: { from: "22:00", until: "07:00" },
      },
    });
  });

  test("empty boxes get a message each, and the typed values come back", () => {
    const result = parseDeviceForm(
      form({ ...car, name: "", powerKw: "", runHours: "" }),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors).toEqual({
      name: "Give it a name",
      powerKw: "Enter the power in kW",
      runHours: "Enter how long it runs",
    });
    expect(result.values.from).toBe("22:00");
  });

  test("run time must be in quarter hours", () => {
    const result = parseDeviceForm(form({ ...car, runHours: "1.1" })); // 66 min
    expect(!result.ok && result.errors.runHours).toBe(
      "Must be a multiple of 15 minutes",
    );
  });

  test("the run must fit in the window", () => {
    const result = parseDeviceForm(
      form({ ...car, from: "01:00", until: "03:00" }),
    );
    expect(!result.ok && result.errors.runHours).toBe(
      "The run time is longer than the allowed window",
    );
  });

  test("a missing time or unknown type gets a plain message", () => {
    const result = parseDeviceForm(form({ ...car, kind: "rocket", until: "" }));
    expect(!result.ok && result.errors).toEqual({
      kind: "Choose a type",
      until: "Choose a time",
    });
  });
});
