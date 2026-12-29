type Stat = { label: string; price: string; time?: string };

/** Three numbers for the day: average, lowest and highest. */
export function DaySummaryCard({ stats }: { stats: Stat[] }) {
  return (
    <dl className="grid gap-4 rounded-card border border-border bg-surface p-4 sm:p-6 sm:grid-cols-3">
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col gap-1">
          <dt className="text-sm text-muted">{s.label}</dt>
          <dd className="text-2xl font-semibold tracking-tight">{s.price}</dd>
          {s.time && <dd className="text-sm text-muted">{s.time}</dd>}
        </div>
      ))}
    </dl>
  );
}
