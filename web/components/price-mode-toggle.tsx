import Link from "next/link";
import type { PriceMode } from "@/lib/total-price";

const OPTIONS: { mode: PriceMode; label: string; href: string }[] = [
  { mode: "total", label: "Total price", href: "/" },
  { mode: "spot", label: "Spot price", href: "/?price=spot" },
];

/**
 * Switches what the dashboard shows. The choice lives in the URL, so it
 * works without JavaScript and the server can read it.
 */
export function PriceModeToggle({ mode }: { mode: PriceMode }) {
  return (
    <div
      role="group"
      aria-label="Price shown"
      className="inline-flex self-start rounded-card border border-border bg-surface p-1"
    >
      {OPTIONS.map((option) => {
        const selected = option.mode === mode;
        return (
          <Link
            key={option.mode}
            href={option.href}
            scroll={false}
            aria-current={selected ? "true" : undefined}
            className={`rounded-sm px-3 py-1.5 text-sm font-medium transition-colors ${
              selected
                ? "bg-accent text-accent-foreground"
                : "text-muted hover:text-foreground"
            }`}
          >
            {option.label}
          </Link>
        );
      })}
    </div>
  );
}
