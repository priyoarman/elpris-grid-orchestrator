import { Skeleton } from "@/components/skeleton";

const card =
  "flex flex-col gap-4 rounded-card border border-border bg-surface p-4 sm:p-6";

/**
 * Shown straight away while a page waits for its data: the outline of a page,
 * gently pulsing. The header and navigation stay usable.
 */
export default function Loading() {
  return (
    <div aria-busy="true" className="flex flex-col gap-6">
      {/* What screen readers hear instead of the shapes */}
      <p role="status" className="sr-only">
        Loading…
      </p>

      {/* Page title and description */}
      <div className="flex flex-col gap-3">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-4 w-72 max-w-full" delay={100} />
      </div>

      {/* A card: title, a big number, two lines of detail */}
      <div className={card}>
        <div className="flex justify-between gap-4">
          <Skeleton className="h-5 w-40" delay={200} />
          <Skeleton className="h-5 w-24" delay={200} />
        </div>
        <Skeleton className="h-10 w-48" delay={300} />
        <Skeleton className="h-4 w-full max-w-md" delay={400} />
        <Skeleton className="h-4 w-2/3 max-w-sm" delay={500} />
      </div>

      {/* A chart card: title, plot area, axis */}
      <div className={card}>
        <Skeleton className="h-5 w-56 max-w-full" delay={600} />
        <div className="flex gap-2">
          <div className="flex w-10 shrink-0 flex-col justify-between py-1">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-3 w-8" delay={700} />
            ))}
          </div>
          <Skeleton className="h-56 flex-1" delay={700} />
        </div>
        <Skeleton className="ml-12 h-3 w-[calc(100%-3rem)]" delay={800} />
      </div>
    </div>
  );
}
