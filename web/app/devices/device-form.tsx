"use client";

import Link from "next/link";
import { useActionState } from "react";
import { DEVICE_KIND_LABELS, type Device, type DeviceKind } from "@/lib/domain";
import { saveDeviceAction, type DeviceFormState } from "./actions";
import type { DeviceFormValues } from "./parse-device-form";

const KINDS = Object.entries(DEVICE_KIND_LABELS) as [DeviceKind, string][];

/** The values to start with: the saved device, or sensible blanks. */
function initialValues(device?: Device): DeviceFormValues {
  return {
    name: device?.name ?? "",
    kind: device?.kind ?? "ev",
    powerKw: device ? String(device.powerKw) : "",
    runHours: device ? String(device.runMinutes / 60) : "",
    from: device?.window.from ?? "22:00",
    until: device?.window.until ?? "07:00",
  };
}

type FieldAttrs = {
  id: string;
  name: string;
  defaultValue: string;
  className: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
};

const inputClass =
  "min-h-11 rounded-card border border-border bg-surface px-3 py-2 aria-invalid:border-price-expensive";

/** Add or edit a device. Pass `device` to edit. */
export function DeviceForm({ device }: { device?: Device }) {
  const [state, formAction, pending] = useActionState<
    DeviceFormState,
    FormData
  >(saveDeviceAction, null);

  // After a failed save, show what the user typed, not the old values.
  const values = state?.values ?? initialValues(device);
  const errors = state?.errors ?? {};

  /**
   * Label, input and error message, linked for screen readers.
   * `input` gets the attributes every field needs and returns the element.
   */
  function field(
    name: keyof DeviceFormValues,
    label: string,
    input: (attrs: FieldAttrs) => React.ReactNode,
    hint?: string,
  ) {
    const error = errors[name];
    const attrs: FieldAttrs = {
      id: name,
      name,
      defaultValue: values[name],
      className: inputClass,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `${name}-error` : undefined,
    };
    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={name} className="font-medium">
          {label}
        </label>
        {input(attrs)}
        {hint && !error && <p className="text-sm text-muted">{hint}</p>}
        {error && (
          <p id={`${name}-error`} className="text-sm text-price-expensive">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    // key: remount with the returned values after a failed save, because
    // React resets a form's fields to their defaults after an action.
    <form
      key={JSON.stringify(values)}
      action={formAction}
      noValidate
      className="flex max-w-md flex-col gap-5"
    >
      {device && <input type="hidden" name="id" value={device.id} />}

      {field("name", "Name", (attrs) => (
        <input {...attrs} maxLength={50} />
      ))}

      {field("kind", "Type", (attrs) => (
        <select {...attrs}>
          {KINDS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      ))}

      {field(
        "powerKw",
        "Power (kW)",
        (attrs) => (
          <input
            {...attrs}
            type="number"
            inputMode="decimal"
            step="0.1"
            min="0.1"
          />
        ),
        "An 11 kW car charger, a 3 kW heat pump…",
      )}

      {field(
        "runHours",
        "Run time (hours)",
        (attrs) => (
          <input
            {...attrs}
            type="number"
            inputMode="decimal"
            step="0.25"
            min="0.25"
          />
        ),
        "In quarter hours: 1½ hours = 1 h 30 min",
      )}

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 font-medium">Allowed to run</legend>
        <div className="grid grid-cols-2 gap-4">
          {field("from", "From", (attrs) => (
            <input {...attrs} type="time" step="900" />
          ))}
          {field("until", "Until", (attrs) => (
            <input {...attrs} type="time" step="900" />
          ))}
        </div>
        <p className="text-sm text-muted">
          Overnight is fine, e.g. 22.00 until 07.00. The same time twice means
          any time of day.
        </p>
      </fieldset>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center rounded-card bg-accent px-4 py-2 font-medium text-accent-foreground disabled:opacity-60"
        >
          {pending ? "Saving…" : device ? "Save changes" : "Add device"}
        </button>
        <Link
          href="/devices"
          className="inline-flex min-h-11 items-center px-3 py-2 text-muted hover:text-foreground"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
