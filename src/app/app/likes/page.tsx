import type { Metadata } from "next";
import Link from "next/link";
import { Heart, MapPin, Sparkles } from "lucide-react";
import { requireVerified } from "@/lib/auth/session";
import { getLikesReceived, getLikesSent } from "@/lib/data/app";
import { Avatar } from "@/components/ui/avatar";
import { Badge, VerifiedBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { LikeBackButton } from "@/components/app/actions";
import { ReportButton } from "@/components/app/report-button";
import { INTENTS } from "@/lib/constants";
import type { DiscoverCandidate } from "@/types";

export const metadata: Metadata = {
  title: "Likes",
};

export const dynamic = "force-dynamic";

export default async function LikesPage() {
  await requireVerified("/app/likes");
  const [received, sent] = await Promise.all([getLikesReceived(), getLikesSent()]);

  return (
    <div className="space-y-10">
      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-bold text-white">Who liked you</h1>
            <p className="mt-1 text-sm text-muted">
              Like them back to match instantly. Likes are only visible to you.
            </p>
          </div>
          <Badge variant="soft">
            <Sparkles className="size-3" aria-hidden="true" /> {received.length}
          </Badge>
        </div>

        {received.length === 0 ? (
          <EmptyState
            icon={<Heart className="size-6" />}
            title="No likes yet"
            description="Complete your profile with clear photos and a real bio — that is the fastest way to get noticed."
            action={<ButtonLink href="/app/discover">Start discovering</ButtonLink>}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {received.map((candidate) => (
              <ReceivedCard key={candidate.id} candidate={candidate} />
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-4">
          <h2 className="font-heading text-xl font-bold text-white">Likes you sent</h2>
          <p className="mt-1 text-sm text-muted">Waiting for them to like you back.</p>
        </div>
        {sent.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-white/12 bg-surface/40 px-5 py-8 text-center text-sm text-muted">
            You have not liked anyone yet.{" "}
            <Link href="/app/discover" className="text-primary-soft underline underline-offset-2">
              Find someone
            </Link>
            .
          </p>
        ) : (
          <div className="divide-y divide-white/8 rounded-card border border-white/10 bg-surface/50">
            {sent.map((candidate) => (
              <div key={candidate.id} className="flex items-center gap-3 p-3.5">
                <Avatar name={candidate.display_name} src={candidate.primary_photo_url} id={candidate.id} size="md" />
                <div className="min-w-0 flex-1">
                  <Link href={`/app/people/${candidate.id}`} className="inline-flex items-center gap-1.5 truncate text-sm font-semibold text-white hover:text-primary-soft">
                    <span className="truncate">
                      {candidate.display_name ?? "Member"}
                      {candidate.age ? <span className="font-normal text-muted">, {candidate.age}</span> : null}
                    </span>
                    {candidate.verified_selfie || candidate.verified_id ? (
                      <VerifiedBadge idVerified={candidate.verified_id && !candidate.verified_selfie} />
                    ) : null}
                  </Link>
                  <p className="truncate text-xs text-muted-2">
                    {candidate.area ?? "Abuja"}
                    {candidate.intent ? ` · ${INTENTS.find((item) => item.value === candidate.intent)?.short}` : ""}
                  </p>
                </div>
                <Badge variant="neutral">Pending</Badge>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function ReceivedCard({ candidate }: { candidate: DiscoverCandidate }) {
  return (
    <Card className="overflow-hidden">
      <Link href={`/app/people/${candidate.id}`} className="block">
        <div className="relative aspect-[5/4] bg-gradient-to-br from-[#3a203f] to-[#17101d]">
          {candidate.primary_photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={candidate.primary_photo_url}
              alt={candidate.display_name ?? "Member"}
              className="size-full object-cover"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="grid size-full place-items-center">
              <Avatar name={candidate.display_name} id={candidate.id} size="xl" />
            </div>
          )}
          {candidate.verified_selfie || candidate.verified_id ? (
            <span className="absolute right-2 top-2">
              <VerifiedBadge />
            </span>
          ) : null}
        </div>
      </Link>
      <div className="p-4">
        <div className="flex items-center gap-1.5">
          <Link href={`/app/people/${candidate.id}`} className="truncate font-semibold text-white hover:text-primary-soft">
            {candidate.display_name ?? "Member"}
            {candidate.age ? <span className="font-normal text-muted">, {candidate.age}</span> : null}
          </Link>
        </div>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-2">
          <MapPin className="size-3" aria-hidden="true" /> {candidate.area ?? "Abuja"}
        </p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <LikeBackButton userId={candidate.id} name={candidate.display_name ?? "them"} />
          <ReportButton targetUserId={candidate.id} className="text-[11px] font-medium text-muted-2 hover:text-danger" />
        </div>
      </div>
    </Card>
  );
}
