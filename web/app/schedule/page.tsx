import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Schedule" };

export default function SchedulePage() {
  return (
    <PageHeader
      title="Schedule"
      description="When each device runs, shown on the price curve."
    />
  );
}
