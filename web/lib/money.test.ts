import { describe, expect, test } from "vitest";
import {
  formatDkk,
  formatKrPerKwh,
  formatOrePerKwh,
  formatWholeDkk,
} from "./money";

const NBSP = " ";

describe("formatDkk", () => {
  test("uses Danish separators", () => {
    expect(formatDkk(1234.5)).toBe(`1.234,50${NBSP}kr.`);
  });

  test("never shows minus zero", () => {
    expect(formatDkk(-0.001)).toBe(`0,00${NBSP}kr.`);
  });
});

describe("formatKrPerKwh", () => {
  test("shows two decimals", () => {
    expect(formatKrPerKwh(1.5)).toBe(`1,50${NBSP}kr./kWh`);
  });
});

describe("formatOrePerKwh", () => {
  test("converts kroner to øre", () => {
    expect(formatOrePerKwh(1.25)).toBe(`125,0${NBSP}øre/kWh`);
  });

  test("keeps negative spot prices negative", () => {
    expect(formatOrePerKwh(-0.052)).toBe(`-5,2${NBSP}øre/kWh`);
  });
});

describe("formatWholeDkk", () => {
  test("rounds to whole kroner", () => {
    expect(formatWholeDkk(503.4)).toBe(`503${NBSP}kr.`);
    expect(formatWholeDkk(1234.6)).toBe(`1.235${NBSP}kr.`);
  });
});
