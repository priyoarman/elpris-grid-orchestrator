import { describe, expect, test } from "vitest";
import {
  deviceSchema,
  newDeviceSchema,
  pricePointSchema,
  scheduledRunSchema,
  tariffSchema,
  taxesSchema,
  windowMinutes,
} from "./domain";

describe("pricePointSchema", () => {
  const valid = {
    zone: "DK1",
    start: "2026-12-26T13:15:00Z",
    spotDkkPerKwh: 0.85,
  };

  test("turns the UTC timestamp into a Date", () => {
    const point = pricePointSchema.parse(valid);
    expect(point.start).toBeInstanceOf(Date);
    expect(point.start.toISOString()).toBe("2026-12-26T13:15:00.000Z");
  });

  test("allows negative spot prices", () => {
    expect(
      pricePointSchema.safeParse({ ...valid, spotDkkPerKwh: -0.05 }).success,
    ).toBe(true);
  });

  test("rejects a timestamp without a time zone", () => {
    // JavaScript would read this as the computer's local time: a classic bug.
    const result = pricePointSchema.safeParse({
      ...valid,
      start: "2026-12-26T13:15:00",
    });
    expect(result.success).toBe(false);
  });

  test("rejects a slot that doesn't start on a quarter hour", () => {
    const result = pricePointSchema.safeParse({
      ...valid,
      start: "2026-12-26T13:10:00Z",
    });
    expect(result.success).toBe(false);
  });

  test("rejects an unknown zone and NaN prices", () => {
    expect(pricePointSchema.safeParse({ ...valid, zone: "SE4" }).success).toBe(
      false,
    );
    expect(
      pricePointSchema.safeParse({ ...valid, spotDkkPerKwh: NaN }).success,
    ).toBe(false);
  });
});

describe("tariffSchema", () => {
  test("needs exactly 24 hourly prices", () => {
    const tariff = {
      gridCompanyId: "radius",
      validFrom: "2026-10-01",
      hourlyDkkPerKwh: Array(24).fill(0.2),
    };
    expect(tariffSchema.safeParse(tariff).success).toBe(true);
    expect(
      tariffSchema.safeParse({
        ...tariff,
        hourlyDkkPerKwh: Array(23).fill(0.2),
      }).success,
    ).toBe(false);
  });
});

describe("taxesSchema", () => {
  test("VAT rate is a fraction, not a percentage", () => {
    const taxes = {
      validFrom: "2026-01-01",
      electricityTaxDkkPerKwh: 0.01,
      transmissionTariffDkkPerKwh: 0.05,
      systemTariffDkkPerKwh: 0.07,
      vatRate: 0.25,
    };
    expect(taxesSchema.safeParse(taxes).success).toBe(true);
    expect(taxesSchema.safeParse({ ...taxes, vatRate: 25 }).success).toBe(
      false,
    );
  });
});

describe("deviceSchema", () => {
  const valid = {
    id: "ev-1",
    name: "Car",
    kind: "ev",
    powerKw: 11,
    runMinutes: 180,
    window: { from: "22:00", until: "07:00" },
  };

  test("accepts a device that runs overnight", () => {
    expect(deviceSchema.safeParse(valid).success).toBe(true);
  });

  test("run time must be whole 15-minute slots", () => {
    const result = deviceSchema.safeParse({ ...valid, runMinutes: 50 });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe(
      "Must be a multiple of 15 minutes",
    );
  });

  test("times must be HH:MM", () => {
    for (const bad of ["7:00", "24:00", "07:00:00"]) {
      const result = deviceSchema.safeParse({
        ...valid,
        window: { from: bad, until: "07:00" },
      });
      expect(result.success, bad).toBe(false);
    }
  });

  test("trims the name and rejects an empty one", () => {
    expect(deviceSchema.parse({ ...valid, name: "  Car  " }).name).toBe("Car");
    expect(deviceSchema.safeParse({ ...valid, name: "   " }).success).toBe(
      false,
    );
  });
});

describe("scheduledRunSchema", () => {
  test("end must be after start", () => {
    const result = scheduledRunSchema.safeParse({
      deviceId: "ev-1",
      start: "2026-12-26T02:00:00Z",
      end: "2026-12-26T01:00:00Z",
      estimatedCostDkk: 3.2,
      baselineCostDkk: 5,
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["end"]);
  });
});

describe("windowMinutes", () => {
  test("same day, overnight and all day", () => {
    expect(windowMinutes("08:00", "16:00")).toBe(480);
    expect(windowMinutes("22:00", "07:00")).toBe(540);
    expect(windowMinutes("00:00", "00:00")).toBe(1440);
  });
});

describe("newDeviceSchema", () => {
  const car = {
    name: "Car",
    kind: "ev",
    powerKw: 11,
    runMinutes: 180,
    window: { from: "22:00", until: "07:00" },
  };

  test("accepts a device without an id", () => {
    expect(newDeviceSchema.safeParse(car).success).toBe(true);
  });

  test("the run must fit in the window", () => {
    const result = newDeviceSchema.safeParse({
      ...car,
      window: { from: "01:00", until: "03:00" },
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]).toMatchObject({
      path: ["runMinutes"],
      message: "The run time is longer than the allowed window",
    });
  });
});
