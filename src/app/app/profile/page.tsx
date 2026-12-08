import type { Metadata } from "next";
import { requireOnboarded } from "@/lib/auth/session";
import { getMyPhotos, getMyPreferences } from "@/lib/data/app";
import { getSiteSettings } from "@/lib/data/settings";
import { ProfileEditor } from "@/components/app/profile-editor";

export const metadata: Metadata = {
  title: "Your profile",
};

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const state = await requireOnboarded();
  if (!state.user || !state.profile) return null;

  const [photos, preferences, settings] = await Promise.all([
    getMyPhotos(state.user.id),
    getMyPreferences(state.user.id),
    getSiteSettings(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Your profile</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          This is how members see you. Use recent, clear photos of yourself and write a bio that invites a
          real conversation.
        </p>
      </div>
      <ProfileEditor
        profile={state.profile}
        photos={photos}
        preferences={preferences}
        incognitoEnabled={settings.features.incognito}
      />
    </div>
  );
}
