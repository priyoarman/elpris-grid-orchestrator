import { describe, expect, test } from "vitest";
import {
  DEFAULT_SETTINGS,
  parseSettings,
  serializeSettings,
  type Settings,
} from "./settings";

const mine: Settings = {
  zone: "DK1",
  gridCompanyId: "n1",
  includeVat: false,
};

describe("parseSettings", () => {
  test("first visit (no cookie) gives the defaults", () => {
    expect(parseSettings(undefined)).toEqual(DEFAULT_SETTINGS);
  });

  test("reads back what was saved", () => {
    expect(parseSettings(serializeSettings(mine))).toEqual(mine);
  });

  test("garbage gives the defaults instead of crashing", () => {
    expect(parseSettings("not json {")).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings("42")).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings("null")).toEqual(DEFAULT_SETTINGS);
  });

  test("one bad field only resets that field", () => {
    const cookie = JSON.stringify({ ...mine, zone: "SE4" });
    expect(parseSettings(cookie)).toEqual({ ...mine, zone: "DK2" });
  });

  test("a field missing from an older cookie gets its default", () => {
    const cookie = JSON.stringify({ zone: "DK1", gridCompanyId: "n1" });
    expect(parseSettings(cookie)).toEqual({ ...mine, includeVat: true });
  });
});

describe("serializeSettings", () => {
  test("only stores the known fields", () => {
    const withExtra = { ...mine, secret: "x" } as Settings;
    expect(JSON.parse(serializeSettings(withExtra))).toEqual(mine);
  });
});
