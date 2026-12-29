import { EmptyState } from "@/components/empty-state";

/** Unknown addresses, and anything that calls notFound(). */
export default function NotFound() {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
      <EmptyState
        title="There's nothing at this address."
        action={{ href: "/", label: "Go to the dashboard" }}
      >
        It may have been deleted, or the link may be wrong.
      </EmptyState>
    </section>
  );
}
