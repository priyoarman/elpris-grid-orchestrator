import Link from "next/link";
import type { PriceMode } from "@/lib/total-price";

type Props = {
  mode: PriceMode;
  /** The page the links go to, e.g. "/" or "/prices". */
  path?: string;
  /** Other URL parameters to keep, e.g. { date: "2026-12-01" }. */
  keep?: Record<string, string>;
};

const OPTIONS: { mode: PriceMode; label: string }[] = [
  { mode: "total", label: "Total price" },
  { mode: "spot", label: "Spot price" },
];

/** The link for one option. Total is the default, so it has no ?price=. */
export function toggleHref(
  mode: PriceMode,
  path = "/",
  keep: Record<string, string> = {},
): string {
  const query = new URLSearchParams(keep);
  if (mode === "spot") query.set("price", "spot");
  const text = query.toString();
  return text ? `${path}?${text}` : path;
}

/**
 * Switches which price is shown. The choice lives in the URL, so it
 * works without JavaScript and the server can read it.
 */
export function PriceModeToggle({ mode, path = "/", keep = {} }: Props) {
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
            href={toggleHref(option.mode, path, keep)}
            scroll={false}
            aria-current={selected ? "true" : undefined}
            className={`inline-flex min-h-11 items-center rounded-sm px-3 text-sm font-medium transition-colors ${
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
