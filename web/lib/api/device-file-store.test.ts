import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { NewDevice } from "@/lib/domain";
import { createDeviceFileStore } from "./device-file-store";

const car: NewDevice = {
  name: "Car",
  kind: "ev",
  powerKw: 11,
  runMinutes: 180,
  window: { from: "22:00", until: "07:00" },
};

let dir: string;
let file: string;
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "devices-"));
  file = join(dir, "nested", "devices.json"); // folder doesn't exist yet
});
afterEach(() => rm(dir, { recursive: true, force: true }));

test("starts empty when there is no file", async () => {
  expect(await createDeviceFileStore(file).list()).toEqual([]);
});

test("create, update and delete, saved to the file", async () => {
  const store = createDeviceFileStore(file);

  const created = await store.create(car);
  expect(created.id).toMatch(/^[0-9a-f-]{36}$/);

  // A brand-new store reads it back from disk.
  expect(await createDeviceFileStore(file).list()).toEqual([created]);

  const renamed = { ...created, name: "Tesla" };
  expect(await store.update(renamed)).toEqual(renamed);
  expect((await store.list())[0].name).toBe("Tesla");

  expect(await store.remove(created.id)).toBe(true);
  expect(await store.list()).toEqual([]);
  expect(JSON.parse(await readFile(file, "utf8"))).toEqual([]);
});

test("updating or deleting a device that doesn't exist", async () => {
  const store = createDeviceFileStore(file);
  expect(await store.update({ ...car, id: "nope" })).toBeUndefined();
  expect(await store.remove("nope")).toBe(false);
});

test("a damaged file is ignored instead of crashing", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const store = createDeviceFileStore(join(dir, "devices.json"));
  await writeFile(join(dir, "devices.json"), "{ not json");
  expect(await store.list()).toEqual([]);
  expect(warn).toHaveBeenCalled();
  warn.mockRestore();
});
