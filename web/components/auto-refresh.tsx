"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { SLOT_MS } from "@/lib/prices";

/**
 * Reloads the page's server data when a new 15-minute slot starts,
 * so "right now" stays right. Shows nothing.
 */
export function AutoRefresh() {
  const router = useRouter();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function schedule() {
      // Danish time is always whole hours from UTC, so slots line up with UTC.
      const untilNextSlot = SLOT_MS - (Date.now() % SLOT_MS);
      timer = setTimeout(() => {
        router.refresh();
        schedule();
      }, untilNextSlot + 1000); // +1 s so we land safely inside the new slot
    }
    schedule();
    return () => clearTimeout(timer);
  }, [router]);

  return null;
}
