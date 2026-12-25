import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Devices" };

export default function DevicesPage() {
  return (
    <PageHeader
      title="Devices"
      description="Your devices (EV, heat pump, battery) will show up here."
    />
  );
}
