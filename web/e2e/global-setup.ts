import { mkdir, rm } from "node:fs/promises";
import { E2E_DATA_DIR } from "../playwright.config";

/** Every run starts with no devices. */
export default async function globalSetup() {
  await rm(E2E_DATA_DIR, { recursive: true, force: true });
  await mkdir(E2E_DATA_DIR, { recursive: true });
}
