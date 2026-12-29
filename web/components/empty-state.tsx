import Link from "next/link";

type Props = {
  title: string;
  children?: React.ReactNode;
  /** A next step, e.g. { href: "/devices/new", label: "Add a device" } */
  action?: { href: string; label: string };
};

/** "Nothing here yet": says why, and what to do next. */
export function EmptyState({ title, children, action }: Props) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-card border border-dashed border-border p-6">
      <p className="font-medium">{title}</p>
      {children && <div className="text-sm text-muted">{children}</div>}
      {action && (
        <Link
          href={action.href}
          className="mt-2 inline-flex min-h-11 items-center rounded-card bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}
