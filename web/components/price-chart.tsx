"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import type { ChartData } from "@/lib/chart";

/** A stretch of the chart to shade, in slot positions (from inclusive, to exclusive). */
export type ChartHighlight = {
  from: number;
  to: number;
  kind: "cheap" | "expensive";
  label: string;
};

const HIGHLIGHT_FILL = {
  cheap: "fill-price-cheap",
  expensive: "fill-price-expensive",
} as const;
const HIGHLIGHT_SWATCH = {
  cheap: "bg-price-cheap",
  expensive: "bg-price-expensive",
} as const;

/** A named row under the chart with a bar from `from` to `to` (slot positions). */
export type ChartLane = {
  label: string;
  from: number;
  to: number;
  /** Read out to screen readers, e.g. "Runs 01.15–04.15". */
  detail: string;
};

type Props = {
  data: ChartData;
  highlights?: ChartHighlight[];
  /** One row per device under the chart, with a bar where it runs. */
  lanes?: ChartLane[];
  title: string;
  /** e.g. "kr./kWh, incl. VAT" */
  unit: string;
};

/*
 * A step line: each 15-minute slot has one price, so the line is flat across
 * the slot and steps at its edge. Shapes are drawn in an SVG that stretches to
 * the card's width; text and dots are HTML on top, so they never stretch.
 */
export function PriceChart({
  data,
  title,
  unit,
  highlights = [],
  lanes = [],
}: Props) {
  const { slots, yMin, yMax } = data;
  const [active, setActive] = useState<number | null>(null);
  const n = slots.length;

  // Positions: x in slots (0..n), y in percent of the plot height (0 = top).
  const y = (price: number) => ((yMax - price) / (yMax - yMin)) * 100;
  const pct = (x: number) => `${(x / n) * 100}%`;

  // M = move to the start, H = go across one slot, V = step up or down.
  const steps = [`M 0 ${y(slots[0].price)}`];
  slots.forEach((slot, i) => {
    if (i > 0) steps.push(`V ${y(slot.price)}`);
    steps.push(`H ${i + 1}`);
  });
  const line = steps.join(" ");
  const baseline = y(Math.max(yMin, 0));
  const area = `${line} V ${baseline} H 0 Z`;

  function pick(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const i = Math.floor(((e.clientX - box.left) / box.width) * n);
    setActive(Math.min(n - 1, Math.max(0, i)));
  }

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const current = active ?? 0;
    const moves: Record<string, number> = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      Home: 0,
      End: n - 1,
    };
    if (!(e.key in moves)) return;
    e.preventDefault();
    setActive(Math.min(n - 1, Math.max(0, moves[e.key])));
  }

  const activeSlot = active === null ? null : slots[active];
  // Keep the tooltip inside the card near the edges.
  const tooltipShift =
    active === null
      ? ""
      : active < n * 0.25
        ? "0%"
        : active > n * 0.75
          ? "-100%"
          : "-50%";

  return (
    <section
      aria-labelledby="price-chart-title"
      className="flex flex-col gap-4 rounded-card border border-border bg-surface p-4 sm:p-6"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
        <h2 id="price-chart-title" className="font-medium">
          {title}
        </h2>
        <span className="text-sm text-muted">{unit}</span>
      </div>

      <div className="flex gap-2">
        {/* Y axis labels */}
        <div className="relative h-56 w-10 shrink-0 text-right text-xs text-muted tabular-nums">
          {data.yTicks.map((t) => (
            <span
              key={t.value}
              className="absolute right-0 -translate-y-1/2"
              style={{ top: `${y(t.value)}%` }}
            >
              {t.label}
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          {/* Plot */}
          <div
            role="group"
            aria-label={`${title}. Use the arrow keys to read each 15-minute price.`}
            tabIndex={0}
            onPointerMove={pick}
            onPointerLeave={() => setActive(null)}
            onFocus={() =>
              setActive(data.nowX === null ? 0 : Math.floor(data.nowX))
            }
            onBlur={() => setActive(null)}
            onKeyDown={onKey}
            className="relative h-56 touch-pan-y rounded-sm outline-offset-4"
          >
            <svg
              viewBox={`0 0 ${n} 100`}
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full overflow-visible"
              aria-hidden="true"
            >
              {/* Shaded windows, under everything else */}
              {highlights.map((h) => (
                <rect
                  key={h.label}
                  x={h.from}
                  width={h.to - h.from}
                  y={0}
                  height={100}
                  className={HIGHLIGHT_FILL[h.kind]}
                  fillOpacity={0.12}
                />
              ))}
              {/* Gridlines: solid hairlines; zero is a little stronger */}
              {data.yTicks.map((t) => (
                <line
                  key={t.value}
                  x1={0}
                  x2={n}
                  y1={y(t.value)}
                  y2={y(t.value)}
                  vectorEffect="non-scaling-stroke"
                  className={
                    t.value === 0 && yMin < 0 ? "stroke-muted" : "stroke-border"
                  }
                  strokeWidth={1}
                />
              ))}
              {/* Where the next day begins */}
              {data.days.slice(1).map((d) => (
                <line
                  key={d.index}
                  x1={d.index}
                  x2={d.index}
                  y1={0}
                  y2={100}
                  vectorEffect="non-scaling-stroke"
                  className="stroke-border"
                  strokeWidth={1}
                />
              ))}
              <path d={area} className="fill-chart-line" fillOpacity={0.1} />
              <path
                d={line}
                fill="none"
                vectorEffect="non-scaling-stroke"
                className="stroke-chart-line"
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {/* "Now": a dashed reference line in the secondary text colour */}
              {data.nowX !== null && (
                <line
                  x1={data.nowX}
                  x2={data.nowX}
                  y1={0}
                  y2={100}
                  vectorEffect="non-scaling-stroke"
                  className="stroke-muted"
                  strokeWidth={1.5}
                  strokeDasharray="6 4"
                />
              )}
              {/* Crosshair */}
              {active !== null && (
                <line
                  x1={active + 0.5}
                  x2={active + 0.5}
                  y1={0}
                  y2={100}
                  vectorEffect="non-scaling-stroke"
                  className="stroke-foreground"
                  strokeWidth={1}
                />
              )}
            </svg>

            {/* Day names */}
            {data.days.map((d) => (
              <span
                key={d.index}
                className="absolute top-0 pl-1.5 text-xs font-medium text-muted"
                style={{ left: pct(d.index) }}
              >
                {d.label}
              </span>
            ))}

            {data.nowX !== null && (
              <span
                className="absolute bottom-0 pl-1.5 text-xs text-muted"
                style={{ left: pct(data.nowX) }}
              >
                Now
              </span>
            )}

            {activeSlot && active !== null && (
              <>
                {/* 8px dot with a 2px ring in the card colour */}
                <span
                  className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-chart-line"
                  style={{
                    left: pct(active + 0.5),
                    top: `${y(activeSlot.price)}%`,
                  }}
                />
                <div
                  className="pointer-events-none absolute top-6 z-10 rounded-card border border-border bg-surface px-3 py-2 text-sm whitespace-nowrap shadow-sm"
                  style={{
                    left: pct(active + 0.5),
                    transform: `translateX(${tooltipShift})`,
                  }}
                >
                  <div className="font-semibold tabular-nums">
                    {activeSlot.priceLabel}
                  </div>
                  <div className="text-xs text-muted">
                    {activeSlot.timeLabel}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* X axis labels (Copenhagen hours) */}
          <div
            className="relative mt-1 h-5 text-xs text-muted tabular-nums"
            aria-hidden="true"
          >
            {data.xTicks.map((t) => (
              <span
                key={t.index}
                className="absolute -translate-x-1/2"
                style={{ left: pct(t.index) }}
              >
                {t.label}
              </span>
            ))}
          </div>

          {/* Device lanes: same x positions as the chart above */}
          {lanes.length > 0 && (
            <ul className="mt-3 flex flex-col gap-2">
              {lanes.map((lane) => (
                <li key={lane.label} className="flex flex-col gap-1">
                  <span className="text-xs font-medium">
                    {lane.label}
                    <span className="sr-only">: {lane.detail}</span>
                  </span>
                  <div className="relative h-2 rounded-full bg-border">
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 rounded-full bg-chart-line"
                      style={{
                        left: pct(lane.from),
                        width: pct(lane.to - lane.from),
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Legend for the shading, so colour is never the only clue. */}
      {highlights.length > 0 && (
        <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
          {highlights.map((h) => (
            <li key={h.label} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={`h-3 w-4 rounded-sm opacity-40 ${HIGHLIGHT_SWATCH[h.kind]}`}
              />
              {h.label}
            </li>
          ))}
        </ul>
      )}

      {/* Screen readers hear the slot the crosshair is on. */}
      <p className="sr-only" aria-live="polite">
        {activeSlot ? `${activeSlot.timeLabel}: ${activeSlot.priceLabel}` : ""}
      </p>

      {/* Every value, without hovering. */}
      <details className="text-sm">
        <summary className="cursor-pointer py-3 text-muted">
          Show as table
        </summary>
        <div className="mt-2 max-h-80 overflow-auto">
          <table className="w-full tabular-nums">
            <thead>
              <tr className="text-left text-muted">
                <th className="py-1 font-medium">Time</th>
                <th className="py-1 text-right font-medium">Price ({unit})</th>
              </tr>
            </thead>
            <tbody>
              {slots.map((s, i) => (
                <tr key={i} className="border-t border-border">
                  <td className="py-1">{s.timeLabel}</td>
                  <td className="py-1 text-right">{s.priceLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
