import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { getApi } from "@/lib/api";
import { getSettings } from "@/lib/settings-server";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  // Both run on the server, at the same time.
  const [settings, companies] = await Promise.all([
    getSettings(),
    getApi().getGridCompanies(),
  ]);

  return (
    <section className="flex flex-col gap-8">
      <PageHeader
        title="Settings"
        description="Choose your price zone, grid company and VAT."
      />
      <SettingsForm settings={settings} companies={companies} />
    </section>
  );
}
