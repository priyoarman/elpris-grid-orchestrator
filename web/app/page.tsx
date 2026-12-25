export default function Home() {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-muted">
          Electricity prices for DK1 and DK2 will show up here.
        </p>
      </div>

      {/* Temporary preview of the price colours. Replaced in step 15. */}
      <div className="flex flex-wrap gap-3">
        <span className="rounded-card border border-border bg-surface px-4 py-2 font-medium text-price-cheap">
          Cheap
        </span>
        <span className="rounded-card border border-border bg-surface px-4 py-2 font-medium text-price-normal">
          Normal
        </span>
        <span className="rounded-card border border-border bg-surface px-4 py-2 font-medium text-price-expensive">
          Expensive
        </span>
      </div>
    </section>
  );
}
