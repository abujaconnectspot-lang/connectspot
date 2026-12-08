"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarClock, Video, VideoOff } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { cn, formatDateTime, timeAgo } from "@/lib/utils";
import type { PublicProfile, VideoSession, VideoStatus } from "@/types";

type SessionWithUser = VideoSession & { other_user: PublicProfile | null };

const STATUS_VARIANT: Record<VideoStatus, "warning" | "primary" | "success" | "danger" | "neutral"> = {
  invited: "warning",
  scheduled: "primary",
  accepted: "primary",
  active: "success",
  declined: "danger",
  ended: "neutral",
  canceled: "neutral",
};

const ACTIVE_STATUSES: VideoStatus[] = ["invited", "scheduled", "accepted", "active"];

export function VideoDatesBoard({
  sessions,
  currentUserId,
  enabled,
  configured,
}: {
  sessions: SessionWithUser[];
  currentUserId: string;
  enabled: boolean;
  configured: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const [joining, setJoining] = useState<string | null>(null);

  const upcoming = sessions.filter((session) => ACTIVE_STATUSES.includes(session.status));
  const past = sessions.filter((session) => !ACTIVE_STATUSES.includes(session.status));

  async function update(sessionId: string, action: "accept" | "decline" | "start" | "end" | "cancel") {
    setBusy(`${sessionId}:${action}`);
    try {
      const response = await fetch("/api/video", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId, action }),
      });
      const result = (await response.json()) as { ok: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Could not update that video date.");
      toast({ title: `Video date ${action}ed`, variant: "success" });
      router.refresh();
    } catch (error) {
      toast({
        title: "Could not update video date",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
    } finally {
      setBusy(null);
    }
  }

  async function join(sessionId: string) {
    setJoining(sessionId);
    try {
      const response = await fetch("/api/video/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId }),
      });
      const result = (await response.json()) as {
        ok: boolean;
        error?: string;
        data?: { configured: boolean; url?: string | null; message?: string };
      };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Could not open that video date.");
      if (!result.data?.configured || !result.data.url) {
        toast({
          title: "Video not available yet",
          description: result.data?.message ?? "A video provider has not been configured.",
          variant: "warning",
        });
        return;
      }
      window.open(result.data.url, "_blank", "noopener,noreferrer");
    } catch (error) {
      toast({
        title: "Could not join video date",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
    } finally {
      setJoining(null);
    }
  }

  if (!enabled) {
    return (
      <EmptyState
        icon={<VideoOff className="size-6" />}
        title="Video dates are switched off"
        description="An administrator has disabled video dates on this deployment. Chat and matches still work."
      />
    );
  }

  if (sessions.length === 0) {
    return (
      <EmptyState
        icon={<Video className="size-6" />}
        title="No video dates yet"
        description="Open a conversation and tap Video to invite your match to a face-to-face call."
        action={<Button variant="outline" onClick={() => router.push("/app/matches")}>Go to matches</Button>}
      />
    );
  }

  return (
    <div className="space-y-6">
      {!configured ? (
        <div className="rounded-2xl border border-warning/30 bg-warning/[0.06] px-4 py-3 text-sm leading-relaxed text-warning">
          A video provider is not configured yet. Invites are recorded, but joining a call is disabled until
          Daily (or another provider) is connected.
        </div>
      ) : null}

      <section>
        <h2 className="mb-3 font-heading text-lg font-bold text-white">Upcoming &amp; active</h2>
        {upcoming.length === 0 ? (
          <div className="rounded-card border border-dashed border-white/12 bg-surface/40 px-5 py-8 text-center text-sm text-muted">
            No active video dates. Invite a match from your conversation.
          </div>
        ) : (
          <div className="space-y-3">
            {upcoming.map((session) => (
              <SessionRow
                key={session.id}
                session={session}
                currentUserId={currentUserId}
                busy={busy}
                joining={joining}
                onUpdate={update}
                onJoin={join}
              />
            ))}
          </div>
        )}
      </section>

      {past.length > 0 ? (
        <section>
          <h2 className="mb-3 font-heading text-lg font-bold text-white">Past video dates</h2>
          <div className="space-y-3">
            {past.map((session) => (
              <SessionRow
                key={session.id}
                session={session}
                currentUserId={currentUserId}
                busy={busy}
                joining={joining}
                onUpdate={update}
                onJoin={join}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function SessionRow({
  session,
  currentUserId,
  busy,
  joining,
  onUpdate,
  onJoin,
}: {
  session: SessionWithUser;
  currentUserId: string;
  busy: string | null;
  joining: string | null;
  onUpdate: (sessionId: string, action: "accept" | "decline" | "start" | "end" | "cancel") => void;
  onJoin: (sessionId: string) => void;
}) {
  const other = session.other_user;
  const mine = session.created_by === currentUserId;
  const canJoin = ["accepted", "active", "scheduled"].includes(session.status);
  const pending = busy?.startsWith(`${session.id}:`) ?? false;

  return (
    <Card className="p-4">
      <div className="flex flex-wrap items-center gap-3">
        <Avatar
          name={other?.display_name ?? "Match"}
          src={other?.primary_photo_url}
          id={other?.id}
          size="md"
          verified={Boolean(other?.verified_selfie || other?.verified_id)}
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-sm font-semibold text-white">{other?.display_name ?? "Your match"}</p>
            <Badge variant={STATUS_VARIANT[session.status]}>{session.status}</Badge>
            {mine ? <Badge variant="outline">You invited</Badge> : <Badge variant="outline">They invited</Badge>}
          </div>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-2">
            <span className="inline-flex items-center gap-1">
              <CalendarClock className="size-3.5" aria-hidden="true" />
              {session.scheduled_for ? formatDateTime(session.scheduled_for) : `Invited ${timeAgo(session.created_at)}`}
            </span>
            {session.started_at ? <span>Started {timeAgo(session.started_at)}</span> : null}
            {session.ended_at ? <span>Ended {timeAgo(session.ended_at)}</span> : null}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {session.status === "invited" && !mine ? (
            <>
              <Button
                size="sm"
                loading={busy === `${session.id}:accept`}
                onClick={() => onUpdate(session.id, "accept")}
              >
                Accept
              </Button>
              <Button
                size="sm"
                variant="ghost"
                loading={busy === `${session.id}:decline`}
                onClick={() => onUpdate(session.id, "decline")}
              >
                Decline
              </Button>
            </>
          ) : null}

          {session.status === "invited" && mine ? (
            <Button
              size="sm"
              variant="ghost"
              loading={busy === `${session.id}:cancel`}
              onClick={() => onUpdate(session.id, "cancel")}
            >
              Cancel invite
            </Button>
          ) : null}

          {canJoin ? (
            <Button
              size="sm"
              loading={joining === session.id}
              leftIcon={<Video className="size-4" />}
              onClick={() => onJoin(session.id)}
            >
              Join
            </Button>
          ) : null}

          {session.status === "active" ? (
            <Button
              size="sm"
              variant="ghost"
              loading={busy === `${session.id}:end`}
              onClick={() => onUpdate(session.id, "end")}
            >
              End
            </Button>
          ) : null}

          {other ? (
            <Link
              href={`/app/matches/${session.match_id}`}
              className="text-xs font-semibold text-muted transition-colors hover:text-white"
            >
              Open chat
            </Link>
          ) : null}
        </div>
      </div>
      {pending ? <span className="sr-only">Updating</span> : null}
      {joining === session.id ? <span className="sr-only">Joining</span> : null}
      <div className={cn("mt-3 text-[11px] leading-relaxed text-muted-2", !canJoin && "hidden")}>
        Video dates run inside a private, two-person room. Never share bank details or personal documents on a
        call.
      </div>
    </Card>
  );
}
