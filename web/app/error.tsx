"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";

type Props = {
  error: Error & { digest?: string };
  /** Fetches the page's data again and re-renders it. */
  unstable_retry: () => void;
};

/**
 * Shown instead of a page when something on it fails, for example when the
 * price service doesn't answer. The header and navigation keep working.
 */
export default function PageError({ error, unstable_retry }: Props) {
  useEffect(() => {
    console.error(error); // also visible in the server log, matched by digest
  }, [error]);

  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-card border border-border bg-surface p-4 sm:p-6"
    >
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      <p className="text-muted">
        We couldn&apos;t load this page. The price service may be busy or down.
        Your settings and devices are safe.
      </p>
      <button
        type="button"
        onClick={() => unstable_retry()}
        className="inline-flex min-h-11 items-center rounded-card bg-accent px-4 py-2 font-medium text-accent-foreground"
      >
        Try again
      </button>
      {/* In production the real message is hidden; this code finds it in the server log. */}
      {error.digest && (
        <p className="text-xs text-muted">Error code: {error.digest}</p>
      )}
    </div>
  );
}
