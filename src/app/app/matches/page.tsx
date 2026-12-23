import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { requireVerified } from "@/lib/auth/session";
import { getMatches } from "@/lib/data/app";
import { Avatar } from "@/components/ui/avatar";
import { Badge, VerifiedBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { timeAgo, truncate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Matches",
};

export const dynamic = "force-dynamic";

export default async function MatchesPage() {
  await requireVerified("/app/matches");
  const matches = await getMatches();

  return (
    <div>
      <div className="mb-5">
        <h1 className="font-heading text-2xl font-bold text-white">Your matches</h1>
        <p className="mt-1 text-sm text-muted">
          Conversations only open after you both like each other.
        </p>
      </div>

      {matches.length === 0 ? (
        <EmptyState
          icon={<MessageCircle className="size-6" />}
          title="No matches yet"
          description="When you and another member like each other, the conversation appears here. Keep discovering — your next match could be one like away."
          action={<ButtonLink href="/app/discover">Discover people</ButtonLink>}
        />
      ) : (
        <div className="divide-y divide-white/8 overflow-hidden rounded-card border border-white/10 bg-surface/50">
          {matches.map((match) => {
            const online =
              match.other_user.show_online !== false &&
              match.other_user.last_active_at &&
              Date.now() - new Date(match.other_user.last_active_at).getTime() < 15 * 60 * 1000;
            return (
              <Link
                key={match.id}
                href={`/app/matches/${match.id}`}
                className="flex items-center gap-3.5 p-4 transition-colors hover:bg-white/[0.04]"
              >
                <div className="relative">
                  <Avatar
                    name={match.other_user.display_name}
                    src={match.other_user.primary_photo_url}
                    id={match.other_user.id}
                    size="lg"
                    verified={match.other_user.verified_selfie || match.other_user.verified_id}
                  />
                  {online ? (
                    <span
                      className="absolute bottom-0.5 right-0.5 size-3 rounded-full border-2 border-surface bg-success"
                      aria-label="Online now"
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="flex min-w-0 items-center gap-1.5 truncate font-semibold text-white">
                      <span className="truncate">{match.other_user.display_name ?? "Member"}</span>
                      {match.other_user.verified_selfie || match.other_user.verified_id ? (
                        <VerifiedBadge idVerified={match.other_user.verified_id && !match.other_user.verified_selfie} />
                      ) : null}
                    </p>
                    <span className="shrink-0 text-[11px] text-muted-2">
                      {match.last_message_at ? timeAgo(match.last_message_at) : timeAgo(match.created_at)}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-sm text-muted">
                    {match.last_message
                      ? `${match.last_sender_id === match.other_user.id ? "" : "You: "}${truncate(match.last_message, 60)}`
                      : "You matched — say hello."}
                  </p>
                </div>
                {match.unread_count > 0 ? (
                  <Badge variant="primary" className="shrink-0">
                    {match.unread_count > 9 ? "9+" : match.unread_count}
                  </Badge>
                ) : null}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
