"use client";

import { deleteDeviceAction } from "./actions";

/** Deletes a device after asking. Without JavaScript it deletes straight away. */
export function DeleteButton({ id, name }: { id: string; name: string }) {
  return (
    <form
      action={deleteDeviceAction}
      onSubmit={(e) => {
        if (!confirm(`Delete ${name}?`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="inline-flex min-h-11 items-center rounded-sm px-3 text-sm text-muted hover:text-price-expensive"
      >
        Delete <span className="sr-only">{name}</span>
      </button>
    </form>
  );
}
