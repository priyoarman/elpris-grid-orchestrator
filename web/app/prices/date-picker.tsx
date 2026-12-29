import Link from "next/link";
import type { DateKey } from "@/lib/time";

type Props = {
  date: DateKey;
  previous: DateKey;
  next: DateKey;
  /** The last day that can have prices (tomorrow). */
  max: DateKey;
  /** Other URL parameters to keep, e.g. { price: "spot" }. */
  keep: Record<string, string>;
};

const href = (date: DateKey, keep: Record<string, string>) =>
  `/prices?${new URLSearchParams({ ...keep, date })}`;

const linkClass =
  "inline-flex min-h-11 items-center rounded-card border border-border bg-surface px-3 py-2 text-sm font-medium hover:bg-background";

/**
 * A plain GET form: choosing a date and pressing "Show" loads
 * /prices?date=..., so it works even without JavaScript.
 */
export function DatePicker({ date, previous, next, max, keep }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link href={href(previous, keep)} scroll={false} className={linkClass}>
        ‹ Previous day
      </Link>

      <form action="/prices" className="flex items-center gap-2">
        {Object.entries(keep).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        <label htmlFor="price-date" className="sr-only">
          Date
        </label>
        <input
          id="price-date"
          type="date"
          name="date"
          defaultValue={date}
          max={max}
          className="min-h-11 rounded-card border border-border bg-surface px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="min-h-11 rounded-card bg-accent px-3 py-2 text-sm font-medium text-accent-foreground"
        >
          Show
        </button>
      </form>

      {date < max && (
        <Link href={href(next, keep)} scroll={false} className={linkClass}>
          Next day ›
        </Link>
      )}
    </div>
  );
}
