"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getApi } from "@/lib/api";
import { parseDeviceForm, type DeviceFormResult } from "./parse-device-form";

/** What the form gets back when saving fails. */
export type DeviceFormState = Extract<DeviceFormResult, { ok: false }> | null;

/** Add a device, or update it if the form has an id. */
export async function saveDeviceAction(
  _previous: DeviceFormState,
  form: FormData,
): Promise<DeviceFormState> {
  const result = parseDeviceForm(form);
  if (!result.ok) return result;

  const api = getApi();
  const id = String(form.get("id") ?? "");
  if (id) {
    // If it was deleted meanwhile (another tab), we simply go back to the
    // list, where it is no longer shown.
    await api.updateDevice({ ...result.device, id });
  } else {
    await api.createDevice(result.device);
  }

  revalidatePath("/devices");
  // redirect() works by throwing, so it must come last (never inside try).
  redirect("/devices");
}

export async function deleteDeviceAction(form: FormData): Promise<void> {
  await getApi().deleteDevice(String(form.get("id") ?? ""));
  revalidatePath("/devices");
}
