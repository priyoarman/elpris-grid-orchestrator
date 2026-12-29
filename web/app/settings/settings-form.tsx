"use client";

import { useActionState, useState } from "react";
import { ZONE_LABELS, type GridCompany, type Zone } from "@/lib/domain";
import type { Settings } from "@/lib/settings";
import { saveSettingsAction, type SaveState } from "./actions";

type Props = {
  settings: Settings;
  companies: GridCompany[];
};

const ZONES = Object.keys(ZONE_LABELS) as Zone[];

export function SettingsForm({ settings, companies }: Props) {
  const [state, formAction, pending] = useActionState<SaveState, FormData>(
    saveSettingsAction,
    { status: "idle" },
  );
  const [zone, setZone] = useState<Zone>(settings.zone);
  const inZone = companies.filter((c) => c.zone === zone);

  // Keep the saved company if it's in the chosen zone, else pick the first.
  const [companyId, setCompanyId] = useState(settings.gridCompanyId);
  const selectedId = inZone.some((c) => c.id === companyId)
    ? companyId
    : (inZone[0]?.id ?? "");

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-6">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-medium">Price zone</legend>
        {ZONES.map((z) => (
          <label key={z} className="flex min-h-11 items-center gap-3">
            <input
              type="radio"
              name="zone"
              value={z}
              checked={zone === z}
              onChange={() => setZone(z)}
              className="size-5 shrink-0 accent-accent"
            />
            <span>
              <span className="font-medium">{z}</span>{" "}
              <span className="text-muted">{ZONE_LABELS[z]}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <label className="flex flex-col gap-2">
        <span className="font-medium">Grid company</span>
        <select
          name="gridCompanyId"
          value={selectedId}
          onChange={(e) => setCompanyId(e.target.value)}
          className="min-h-11 rounded-card border border-border bg-surface px-3 py-2"
        >
          {inZone.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex min-h-11 items-center gap-3">
        <input
          type="checkbox"
          name="includeVat"
          defaultChecked={settings.includeVat}
          className="size-5 shrink-0 accent-accent"
        />
        <span>Show prices with 25 % VAT (what you pay)</span>
      </label>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center rounded-card bg-accent px-4 py-2 font-medium text-accent-foreground disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save"}
        </button>
        {/* Screen readers announce this text when it changes. */}
        <p role="status" className="text-sm">
          {state.status === "saved" && (
            <span className="text-price-cheap">Saved.</span>
          )}
          {state.status === "error" && (
            <span className="text-price-expensive">{state.message}</span>
          )}
        </p>
      </div>
    </form>
  );
}
