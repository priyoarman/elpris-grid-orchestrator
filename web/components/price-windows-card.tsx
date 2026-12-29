export type WindowItem = {
  duration: string; // "1 hour"
  time: string; // "Wed, 30 Dec · 02.00–05.00"
  price: string; // "1,20 kr./kWh"
};

type Props = {
  cheapest: WindowItem[];
  priciest: WindowItem[];
  /** e.g. "Average total price, incl. VAT" */
  note: string;
};

const GROUPS = [
  { key: "cheapest", title: "Cheapest", swatch: "bg-price-cheap" },
  { key: "priciest", title: "Most expensive", swatch: "bg-price-expensive" },
] as const;

/** When to use power, and when to avoid it, from now on. */
export function PriceWindowsCard(props: Props) {
  return (
    <section
      aria-labelledby="windows-title"
      className="flex flex-col gap-4 rounded-card border border-border bg-surface p-4 sm:p-6"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
        <h2 id="windows-title" className="font-medium">
          Best and worst times from now
        </h2>
        <span className="text-sm text-muted">{props.note}</span>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {GROUPS.map((group) => (
          <div key={group.key} className="flex flex-col gap-3">
            <h3 className="flex items-center gap-2 text-sm font-medium">
              {/* The colour sits beside the text; the text keeps the text colour. */}
              <span
                aria-hidden="true"
                className={`size-2.5 rounded-full ${group.swatch}`}
              />
              {group.title}
            </h3>
            <ul className="flex flex-col gap-2">
              {props[group.key].map((item) => (
                <li
                  key={item.duration}
                  className="flex items-baseline justify-between gap-4 text-sm"
                >
                  <span>
                    <span className="font-medium">{item.duration}</span>
                    <span className="block text-muted">{item.time}</span>
                  </span>
                  <span className="font-medium whitespace-nowrap tabular-nums">
                    {item.price}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
