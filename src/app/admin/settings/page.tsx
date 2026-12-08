import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/session";
import { getSiteSettings } from "@/lib/data/settings";
import { AdminSettingsForm } from "@/components/admin/settings-form";

export const metadata: Metadata = {
  title: "Site settings",
};

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireAdmin();
  const settings = await getSiteSettings();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Site settings</h1>
        <p className="mt-1 text-sm text-muted">
          Announcements and feature flags are stored in the database and apply immediately.
        </p>
      </div>
      <AdminSettingsForm settings={settings} />
    </div>
  );
}
