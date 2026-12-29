import type { Metadata } from "next";
import { EmptyState } from "@/components/empty-state";
import Link from "next/link";
import { connection } from "next/server";
import { PageHeader } from "@/components/page-header";
import { getApi } from "@/lib/api";
import { DEVICE_KIND_LABELS } from "@/lib/domain";
import { formatClock, formatDuration } from "@/lib/time";
import { DeleteButton } from "./delete-button";

export const metadata: Metadata = { title: "Devices" };

export default async function DevicesPage() {
  // Read the devices on every visit, not once at build time.
  await connection();
  const devices = await getApi().getDevices();

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeader
          title="Devices"
          description="Things that use a lot of power and can wait for cheaper hours."
        />
        <Link
          href="/devices/new"
          className="inline-flex min-h-11 items-center rounded-card bg-accent px-4 py-2 font-medium text-accent-foreground"
        >
          Add device
        </Link>
      </div>

      {devices.length === 0 ? (
        <EmptyState
          title="No devices yet"
          action={{ href: "/devices/new", label: "Add a device" }}
        >
          Add your car, heat pump or home battery to see when it&apos;s cheapest
          to run.
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {devices.map((d) => (
            <li
              key={d.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-border bg-surface p-4"
            >
              <div className="flex flex-col gap-0.5">
                <span className="font-medium">{d.name}</span>
                <span className="text-sm text-muted">
                  {DEVICE_KIND_LABELS[d.kind]} · {d.powerKw} kW · runs{" "}
                  {formatDuration(d.runMinutes)}{" "}
                  {d.window.from === d.window.until
                    ? "any time of day"
                    : `between ${formatClock(d.window.from)}–${formatClock(d.window.until)}`}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Link
                  href={`/devices/${d.id}`}
                  className="inline-flex min-h-11 items-center rounded-sm px-3 text-sm font-medium hover:bg-background"
                >
                  Edit <span className="sr-only">{d.name}</span>
                </Link>
                <DeleteButton id={d.id} name={d.name} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
