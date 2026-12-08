import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Briefcase, GraduationCap, MapPin, Sparkles, Church } from "lucide-react";
import { requireSubscriber } from "@/lib/auth/session";
import { getProfileRelationship, getPublicProfile } from "@/lib/data/app";
import { Avatar } from "@/components/ui/avatar";
import { Badge, VerifiedBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProfileActions, ProfileGallery } from "@/components/app/profile-actions";
import { ReportButton } from "@/components/app/report-button";
import { INTENTS } from "@/lib/constants";
import { timeAgo } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Profile",
};

export const dynamic = "force-dynamic";

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const state = await requireSubscriber("/app/discover");
  if (!state.user) return null;

  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  if (id === state.user.id) {
    return (
      <div className="mx-auto max-w-xl rounded-card border border-white/10 bg-surface/50 p-8 text-center">
        <h1 className="font-heading text-2xl font-bold text-white">This is your profile</h1>
        <p className="mt-2 text-sm text-muted">Edit your photos and details from your profile page.</p>
        <ButtonLink href="/app/profile" className="mt-5">
          Edit profile
        </ButtonLink>
      </div>
    );
  }

  const [profile, relationship] = await Promise.all([
    getPublicProfile(id),
    getProfileRelationship(id),
  ]);
  if (!profile) notFound();

  const online =
    profile.show_online !== false &&
    profile.last_active_at &&
    Date.now() - new Date(profile.last_active_at).getTime() < 15 * 60 * 1000;

  return (
    <div className="space-y-6">
      <Link
        href="/app/discover"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-white"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to discover
      </Link>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <Card className="overflow-hidden">
            <ProfileGallery
              name={profile.display_name}
              photos={profile.photo_urls ?? []}
              fallback={<Avatar name={profile.display_name} id={profile.id} size="xl" />}
            />
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-heading text-2xl font-bold text-white">
                  {profile.display_name ?? "Member"}
                  {profile.age ? <span className="font-normal text-muted">, {profile.age}</span> : null}
                </h1>
                {profile.verified_selfie || profile.verified_id ? (
                  <VerifiedBadge idVerified={profile.verified_id} showLabel />
                ) : null}
                {online ? (
                  <Badge variant="success">
                    <span className="size-1.5 rounded-full bg-success" aria-hidden="true" /> Online now
                  </Badge>
                ) : null}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-4" aria-hidden="true" /> {profile.area ?? "Abuja"}
                </span>
                {profile.distance_band ? <span>{profile.distance_band}</span> : null}
                {profile.last_active_at ? <span>Active {timeAgo(profile.last_active_at)}</span> : null}
              </div>

              {profile.bio ? (
                <p className="mt-5 whitespace-pre-wrap text-sm leading-relaxed text-muted">{profile.bio}</p>
              ) : (
                <p className="mt-5 text-sm italic text-muted-2">This member has not written a bio yet.</p>
              )}

              {(profile.occupation || profile.education || profile.religion) ? (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {profile.occupation ? (
                    <Fact icon={<Briefcase className="size-4" />} label="Work" value={profile.occupation} />
                  ) : null}
                  {profile.education ? (
                    <Fact icon={<GraduationCap className="size-4" />} label="Education" value={profile.education} />
                  ) : null}
                  {profile.religion ? (
                    <Fact icon={<Church className="size-4" />} label="Faith" value={profile.religion} />
                  ) : null}
                </div>
              ) : null}

              {profile.interests && profile.interests.length > 0 ? (
                <div className="mt-6">
                  <h2 className="text-[13px] font-semibold text-white/90">Interests</h2>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {profile.interests.map((interest) => (
                      <Badge key={interest} variant="neutral">
                        {interest}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Looking for</p>
            <p className="mt-1.5 text-sm font-semibold text-white">
              {INTENTS.find((item) => item.value === profile.intent)?.label ?? "Not specified"}
            </p>
            {profile.shared_interests && profile.shared_interests.length > 0 ? (
              <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-primary-soft">
                <Sparkles className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                You both like {profile.shared_interests.slice(0, 3).join(", ")}.
              </p>
            ) : null}
          </Card>

          <ProfileActions
            userId={profile.id}
            name={profile.display_name ?? "them"}
            liked={relationship.liked}
            saved={relationship.saved}
            blocked={relationship.blocked}
            matchId={relationship.matched_match_id}
          />

          <div className="rounded-card border border-white/10 bg-surface/40 p-4 text-xs leading-relaxed text-muted-2">
            <p>
              Never send money or share bank details, even if the request feels urgent. Report anything
              suspicious — our moderation team reviews every report.
            </p>
            <div className="mt-3">
              <ReportButton targetUserId={profile.id} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Fact({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-white/8 bg-white/[0.02] p-3">
      <span className="mt-0.5 text-primary" aria-hidden="true">
        {icon}
      </span>
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-2">{label}</p>
        <p className="text-sm text-white">{value}</p>
      </div>
    </div>
  );
}
