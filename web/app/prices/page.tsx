import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Prices" };

export default function PricesPage() {
  return (
    <PageHeader
      title="Prices"
      description="Price history for DK1 and DK2 will show up here."
    />
  );
}
