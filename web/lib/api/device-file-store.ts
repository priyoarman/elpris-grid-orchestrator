import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { z } from "zod";
import { deviceSchema, type Device, type NewDevice } from "@/lib/domain";

/*
 * Mock mode keeps devices in a small JSON file, so they survive a server
 * restart. Fine for one user on one machine; the .NET API replaces it.
 */
export function createDeviceFileStore(filePath: string) {
  async function read(): Promise<Device[]> {
    let text: string;
    try {
      text = await readFile(filePath, "utf8");
    } catch {
      return []; // no file yet
    }
    try {
      const result = z.array(deviceSchema).safeParse(JSON.parse(text));
      if (result.success) return result.data;
    } catch {
      // not valid JSON: fall through
    }
    console.warn(`Ignoring unreadable device file: ${filePath}`);
    return [];
  }

  async function write(devices: Device[]): Promise<void> {
    await mkdir(dirname(filePath), { recursive: true });
    // Write a temporary file, then swap it in, so a crash mid-write
    // never leaves a half-written file behind.
    const temp = `${filePath}.tmp`;
    await writeFile(temp, JSON.stringify(devices, null, 2));
    await rename(temp, filePath);
  }

  return {
    list: read,

    async create(input: NewDevice): Promise<Device> {
      const device = { ...input, id: crypto.randomUUID() };
      await write([...(await read()), device]);
      return device;
    },

    async update(device: Device): Promise<Device | undefined> {
      const devices = await read();
      const i = devices.findIndex((d) => d.id === device.id);
      if (i === -1) return undefined;
      devices[i] = device;
      await write(devices);
      return device;
    },

    async remove(id: string): Promise<boolean> {
      const devices = await read();
      const rest = devices.filter((d) => d.id !== id);
      if (rest.length === devices.length) return false;
      await write(rest);
      return true;
    },
  };
}
