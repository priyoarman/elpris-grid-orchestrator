import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { DeviceForm } from "../device-form";

export const metadata: Metadata = { title: "Add device" };

export default function NewDevicePage() {
  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Add device"
        description="Tell us how much power it uses and when it's allowed to run."
      />
      <DeviceForm />
    </section>
  );
}
