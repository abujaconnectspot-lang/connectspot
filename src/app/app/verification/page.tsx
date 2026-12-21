import type { Metadata } from "next";
import { requireOnboarded } from "@/lib/auth/session";
import { getVerificationState } from "@/lib/data/app";
import { VerificationForm, PhoneVerificationCard } from "@/components/app/verification-form";

export const metadata: Metadata = {
  title: "Verification",
};

export const dynamic = "force-dynamic";

export default async function VerificationPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const state = await requireOnboarded();
  if (!state.profile) return null;
  const { reason } = await searchParams;

  const { selfie, id, history } = await getVerificationState();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Verification</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          Verified members get a badge on their profile and are more likely to match. Verification is private:
          your selfie and ID are only seen by our moderation team.
        </p>
      </div>

      {reason === "required" && !state.profile.verified_selfie ? (
        <div className="rounded-card border border-warning/30 bg-warning/[0.08] p-4 text-sm leading-relaxed text-warning">
          <p className="font-semibold">Selfie verification is required</p>
          <p className="mt-1 text-warning/90">
            To keep Abuja Connect Spot safe and real, members need an approved selfie verification before using
            discovery, likes, matches, chat, or video dates. Submit a clear selfie below — our team reviews it.
          </p>
        </div>
      ) : null}

      <VerificationForm selfie={selfie} id={id} history={history} />

      <PhoneVerificationCard phone={state.profile.phone} verified={state.profile.verified_phone} />

      <div className="rounded-card border border-white/10 bg-surface/40 p-4 text-xs leading-relaxed text-muted-2">
        <p className="font-semibold text-white">How we handle your verification data</p>
        <p className="mt-1.5">
          Verification files are stored in a private bucket, re-encoded to remove location metadata, and only
          signed links are shown to authorised moderators. We keep verification records for as long as your
          account is active and delete them with your account, except where we must retain evidence of a
          serious safety incident.
        </p>
      </div>
    </div>
  );
}
