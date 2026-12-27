import type { PricePoint, Zone } from "@/lib/domain";
import { dayBounds, minutesSinceMidnight, type DateKey } from "@/lib/time";

/*
 * Fake but realistic day-ahead spot prices, in DKK per kWh excluding VAT.
 * Used until the .NET API serves real prices from Energi Data Service.
 *
 * The same zone and day always give the same prices (seeded randomness),
 * so tests are stable and the server and browser render the same numbers.
 */

const SLOT_MS = 15 * 60 * 1000;

/** All 15-minute spot prices for one Copenhagen day (92, 96 or 100 slots). */
export function mockSpotPrices(zone: Zone, date: DateKey): PricePoint[] {
  const random = seededRandom(`${zone}:${date}`);
  const month = Number(date.slice(5, 7));
  const dayLevel = 0.85 + random() * 0.3; // windy days are cheaper
  const sunshine = 0.3 + random() * 0.8; // sunny days dip lower at midday

  const { start, end } = dayBounds(date);
  const points: PricePoint[] = [];

  for (let t = start.getTime(); t < end.getTime(); t += SLOT_MS) {
    const slotStart = new Date(t);
    const hour = minutesSinceMidnight(slotStart) / 60;
    const noise = (random() - 0.5) * 0.12;

    let price = dailyCurve(hour, month, sunshine) * dayLevel + noise;
    if (zone === "DK2") price = price * 1.08 + 0.03; // east is usually a bit dearer

    points.push({ zone, start: slotStart, spotDkkPerKwh: round(price) });
  }
  return points;
}

/** The typical shape of a Danish price day, before noise. */
function dailyCurve(hour: number, month: number, sunshine: number): number {
  const isWinter = month <= 2 || month >= 11;
  const isSummer = month >= 5 && month <= 8;
  const season = isWinter ? 1.25 : isSummer ? 0.8 : 1;
  const solar = isSummer ? 0.75 : isWinter ? 0.1 : 0.4;

  const night = 0.55;
  const morningPeak = 0.45 * bump(hour, 8, 1.5);
  const eveningPeak = 0.9 * bump(hour, 18.5, 1.6);
  const solarDip = solar * sunshine * bump(hour, 13, 2.2);

  return (night + morningPeak + eveningPeak - solarDip) * season;
}

/** A smooth hill centred on `centre` (bell curve, height 1). */
function bump(hour: number, centre: number, width: number): number {
  return Math.exp(-((hour - centre) ** 2) / (2 * width ** 2));
}

/** Energi Data Service gives DKK/MWh with 2 decimals = DKK/kWh with 5. */
function round(dkkPerKwh: number): number {
  return Math.round(dkkPerKwh * 100_000) / 100_000;
}

/** Deterministic random numbers in [0, 1) from a text seed (mulberry32). */
function seededRandom(seed: string): () => number {
  let state = 0;
  for (const char of seed) {
    state = (Math.imul(state, 31) + char.charCodeAt(0)) | 0;
  }
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let x = Math.imul(state ^ (state >>> 15), 1 | state);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4_294_967_296;
  };
}
