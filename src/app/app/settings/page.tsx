import type { Metadata } from "next";
import { requireOnboarded } from "@/lib/auth/session";
import { getSiteSettings } from "@/lib/data/settings";
import { SettingsForm } from "@/components/app/settings-form";

export const metadata: Metadata = {
  title: "Settings",
};

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const state = await requireOnboarded();
  if (!state.profile) return null;
  const settings = await getSiteSettings();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Settings</h1>
        <p className="mt-1 text-sm text-muted">Control notifications, privacy and your account data.</p>
      </div>
      <SettingsForm profile={state.profile} incognitoEnabled={settings.features.incognito} />
    </div>
  );
}
