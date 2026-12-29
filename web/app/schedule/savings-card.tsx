import { formatDkk, formatWholeDkk } from "@/lib/money";
import type { SavingsSummary } from "@/lib/savings";

/** The headline of the Schedule page: what waiting for cheaper hours saves. */
export function SavingsCard({ summary }: { summary: SavingsSummary }) {
  const nothingToSave = summary.saved < 0.005;

  return (
    <section
      aria-labelledby="savings-title"
      className="flex flex-col gap-2 rounded-card border border-border bg-surface p-4 sm:p-6"
    >
      <h2 id="savings-title" className="font-medium">
        Estimated savings
      </h2>
      {nothingToSave ? (
        <p className="text-muted">
          Your devices already run at their cheapest times.
        </p>
      ) : (
        <>
          <p className="text-5xl font-semibold tracking-tight">
            {formatDkk(summary.saved)}
          </p>
          <p className="text-sm text-muted">
            The plan costs {formatDkk(summary.planned)} instead of{" "}
            {formatDkk(summary.straightAway)} if every device started as soon as
            it was allowed.
          </p>
          <p className="text-sm text-muted">
            About {formatWholeDkk(summary.perMonth)} a month if every day is
            like this one.
          </p>
        </>
      )}
    </section>
  );
}
