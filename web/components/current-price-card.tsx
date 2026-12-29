import { ZONE_LABELS, type Zone } from "@/lib/domain";
import { formatKrPerKwh } from "@/lib/money";
import type { PriceLevel } from "@/lib/prices";
import { formatTime } from "@/lib/time";

type Props = {
  zone: Zone;
  /** DKK per kWh, already with VAT if includeVat is true. */
  price: number;
  includeVat: boolean;
  start: Date;
  end: Date;
  level: PriceLevel;
  nextPrice?: number;
};

// Full class names, written out so Tailwind can find them in the code.
const LEVEL_STYLES: Record<PriceLevel, { label: string; className: string }> = {
  cheap: { label: "Cheap", className: "text-price-cheap" },
  normal: { label: "Normal", className: "text-price-normal" },
  expensive: { label: "Expensive", className: "text-price-expensive" },
};

export function CurrentPriceCard(props: Props) {
  const { zone, price, includeVat, start, end, level, nextPrice } = props;
  const style = LEVEL_STYLES[level];

  return (
    <section
      aria-labelledby="current-price-title"
      className="flex flex-col gap-3 rounded-card border border-border bg-surface p-6"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="current-price-title" className="font-medium">
          Spot price right now
        </h2>
        <span className={`text-sm font-semibold ${style.className}`}>
          {style.label} for today
        </span>
      </div>

      <p className="text-4xl font-semibold tracking-tight tabular-nums">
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
    </section>
  );
}
