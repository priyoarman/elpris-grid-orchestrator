import Link from "next/link";
import { MainNav } from "./main-nav";

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex w-full max-w-page flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center self-start text-lg sm:self-auto font-semibold tracking-tight"
        >
          Elpris
        </Link>
        <MainNav />
      </div>
    </header>
  );
}
