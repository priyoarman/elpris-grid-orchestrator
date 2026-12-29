/**
 * Shown straight away while a page waits for its data. The header and
 * navigation stay usable. It only pulses for people who haven't asked their
 * device to reduce motion.
 */
export default function Loading() {
  const block = "rounded-card bg-border/60 motion-safe:animate-pulse";
  return (
    <div aria-busy="true" className="flex flex-col gap-6">
      <p role="status" className="sr-only">
        Loading…
      </p>
      <div className="flex flex-col gap-2" aria-hidden="true">
        <div className={`${block} h-8 w-48`} />
        <div className={`${block} h-5 w-80 max-w-full`} />
      </div>
      <div className={`${block} h-40`} aria-hidden="true" />
      <div className={`${block} h-72`} aria-hidden="true" />
    </div>
  );
}
