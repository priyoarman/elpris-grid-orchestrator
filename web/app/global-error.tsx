"use client"; // Error boundaries must be Client Components

import "./globals.css";

type Props = {
  error: Error & { digest?: string };
  unstable_retry: () => void;
};

/**
 * The last safety net: used only if the root layout itself fails.
 * It replaces the whole page, so it brings its own <html> and <body>.
 */
export default function GlobalError({ error, unstable_retry }: Props) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center p-6 font-sans">
        <title>Something went wrong · Elpris Grid Orchestrator</title>
        <div role="alert" className="flex max-w-md flex-col items-start gap-3">
          <h1 className="text-xl font-semibold">Something went wrong</h1>
          <p className="text-muted">
            The app couldn&apos;t start. Please try again.
          </p>
          <button
            type="button"
            onClick={() => unstable_retry()}
            className="inline-flex min-h-11 items-center rounded-card bg-accent px-4 py-2 font-medium text-accent-foreground"
          >
            Try again
          </button>
          {error.digest && (
            <p className="text-xs text-muted">Error code: {error.digest}</p>
          )}
        </div>
      </body>
    </html>
  );
}
