import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAccess } from "@/lib/auth/session";
import { getMyPreferences } from "@/lib/data/app";
import { OnboardingWizard } from "@/components/app/onboarding-wizard";

export const metadata: Metadata = {
  title: "Set up your profile",
};

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const state = await requireAccess();
  if (!state.user) redirect("/login");
  if (state.isOnboarded) redirect("/app/discover");

  const preferences = await getMyPreferences(state.user.id);

  return (
    <div>
      <div className="mx-auto mb-8 max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-primary">Almost there</p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-white">Build a profile worth matching</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          It takes a few minutes. Your profile is only visible to signed-in members, and your exact
          location is never shown.
        </p>
      </div>
      <OnboardingWizard
        initialName={state.profile?.display_name ?? ""}
        initialPreferences={preferences}
      />
    </div>
  );
}
