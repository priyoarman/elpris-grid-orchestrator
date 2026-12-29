import { ZONE_LABELS, type Zone } from "@/lib/domain";
import { formatKrPerKwh } from "@/lib/money";
import type { PriceLevel } from "@/lib/prices";
import { formatTime } from "@/lib/time";

export type BreakdownRow = { label: string; value: number };

type Props = {
  title: string;
  zone: Zone;
  /** DKK per kWh, already with VAT if includeVat is true. */
  price: number;
  includeVat: boolean;
  start: Date;
  end: Date;
  level: PriceLevel;
  nextPrice?: number;
  /** The parts of the total. The last row is the total itself. */
  breakdown?: BreakdownRow[];
};

// Full class names, written out so Tailwind can find them in the code.
const LEVEL_STYLES: Record<PriceLevel, { label: string; className: string }> = {
  cheap: { label: "Cheap", className: "text-price-cheap" },
  normal: { label: "Normal", className: "text-price-normal" },
  expensive: { label: "Expensive", className: "text-price-expensive" },
};

export function CurrentPriceCard(props: Props) {
  const { title, zone, price, includeVat, start, end, level } = props;
  const { nextPrice, breakdown } = props;
  const style = LEVEL_STYLES[level];

  return (
    <section
      aria-labelledby="current-price-title"
      className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4 sm:p-6"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
        <h2 id="current-price-title" className="font-medium">
          {title}
        </h2>
        <span className={`text-sm font-semibold ${style.className}`}>
          {style.label} for today
        </span>
      </div>

      <p className="text-4xl font-semibold tracking-tight">
        {formatKrPerKwh(price)}
      </p>

      <p className="text-sm text-muted">
        {formatTime(start)}–{formatTime(end)} · {zone} {ZONE_LABELS[zone]} ·{" "}
        {includeVat ? "incl. VAT" : "excl. VAT"}
      </p>

      {nextPrice !== undefined && (
        <p className="text-sm">
          Next 15 minutes:{" "}
          <span className="font-medium tabular-nums">
            {formatKrPerKwh(nextPrice)}
          </span>
        </p>
      )}

      {breakdown && (
        <dl className="mt-2 flex flex-col border-t border-border pt-3 text-sm">
          {breakdown.map((row, i) => {
            const isTotal = i === breakdown.length - 1;
            return (
              <div
                key={row.label}
                className={`flex justify-between gap-4 py-0.5 ${
                  isTotal
                    ? "mt-1 border-t border-border pt-2 font-semibold"
                    : ""
                }`}
              >
                <dt className={isTotal ? "" : "text-muted"}>{row.label}</dt>
                <dd className="tabular-nums">{formatKrPerKwh(row.value)}</dd>
              </div>
            );
          })}
        </dl>
      )}
    </section>
  );
}
