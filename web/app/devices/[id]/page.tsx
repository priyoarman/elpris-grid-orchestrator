import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { getApi } from "@/lib/api";
import { DeviceForm } from "../device-form";

export const metadata: Metadata = { title: "Edit device" };

type Props = { params: Promise<{ id: string }> };

export default async function EditDevicePage({ params }: Props) {
  const { id } = await params;
  const device = (await getApi().getDevices()).find((d) => d.id === id);
  if (!device) notFound(); // shows the 404 page

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title={`Edit ${device.name}`}
        description="Change the details and save."
      />
      <DeviceForm device={device} />
    </section>
  );
}
