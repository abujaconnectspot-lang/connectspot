"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Info, Send, Video } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge, VerifiedBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { inputClasses } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { cn, formatDateTime, timeAgo } from "@/lib/utils";
import { BlockButton, UnmatchButton } from "@/components/app/actions";
import { ReportButton } from "@/components/app/report-button";
import type { ChatMessage, PublicProfile, VideoSession } from "@/types";

export function ChatPanel({
  matchId,
  currentUserId,
  otherUser,
  initialMessages,
  videoSessions,
  videoEnabled,
}: {
  matchId: string;
  currentUserId: string;
  otherUser: PublicProfile;
  initialMessages: ChatMessage[];
  videoSessions: VideoSession[];
  videoEnabled: boolean;
}) {
  const { toast } = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [sessions, setSessions] = useState<VideoSession[]>(videoSessions);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastCountRef = useRef(initialMessages.length);

  const latestSession = useMemo(
    () => sessions.find((session) => !["ended", "canceled", "declined"].includes(session.status)) ?? null,
    [sessions],
  );

  const markRead = useCallback(() => {
    void fetch(`/api/matches/${matchId}/read`, { method: "POST" }).catch(() => undefined);
  }, [matchId]);

  const refreshMessages = useCallback(async () => {
    try {
      const response = await fetch(`/api/matches/${matchId}/messages`, { cache: "no-store" });
      if (!response.ok) return;
      const result = (await response.json()) as { ok?: boolean; data?: { messages?: ChatMessage[] } };
      const next = result.data?.messages;
      if (!Array.isArray(next)) return;
      setMessages((current) => {
        if (next.length === current.length && next[next.length - 1]?.id === current[current.length - 1]?.id) {
          return current;
        }
        return next;
      });
      const last = next[next.length - 1];
      if (next.length > lastCountRef.current && last && last.sender_id !== currentUserId) {
        markRead();
      }
      lastCountRef.current = next.length;
    } catch {
      // Polling is best-effort; the next interval retries.
    }
  }, [matchId, currentUserId, markRead]);

  useEffect(() => {
    markRead();
  }, [markRead]);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") void refreshMessages();
    }, 4000);
    const onFocus = () => void refreshMessages();
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [refreshMessages]);

  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages.length]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const text = body.trim();
    if (!text || sending) return;
    setSending(true);
    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ match_id: matchId, body: text }),
      });
      const result = (await response.json()) as
        | { ok: true; data: { message: ChatMessage } }
        | { ok: false; error: string };
      if (!response.ok || !result.ok) throw new Error(result.ok ? "Could not send." : result.error);
      setMessages((current) =>
        current.some((message) => message.id === result.data.message.id)
          ? current
          : [...current, result.data.message],
      );
      lastCountRef.current += 1;
      setBody("");
    } catch (error) {
      toast({
        title: "Message not sent",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
    } finally {
      setSending(false);
    }
  }

  async function inviteToVideo() {
    setInviting(true);
    try {
      const response = await fetch("/api/video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ match_id: matchId }),
      });
      const result = (await response.json()) as
        | { ok: true; data: { session: VideoSession; room_url: string | null } }
        | { ok: false; error: string };
      if (!response.ok || !result.ok) throw new Error(result.ok ? "Could not invite." : result.error);
      setSessions((current) => [result.data.session, ...current]);
      toast({
        title: "Video date invited",
        description: result.data.room_url
          ? "Open Video dates to join when they accept."
          : "The invite is saved. A video provider still needs to be configured before you can join.",
        variant: result.data.room_url ? "success" : "warning",
      });
    } catch (error) {
      toast({
        title: "Could not start a video date",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
    } finally {
      setInviting(false);
    }
  }

  return (
    <div className="flex h-[calc(100dvh-11rem)] min-h-[30rem] flex-col overflow-hidden rounded-card border border-white/10 bg-surface/50">
      <div className="flex items-center gap-3 border-b border-white/8 p-3.5">
        <Link href={`/app/people/${otherUser.id}`}>
          <Avatar
            name={otherUser.display_name}
            src={otherUser.primary_photo_url}
            id={otherUser.id}
            size="md"
            verified={otherUser.verified_selfie || otherUser.verified_id}
          />
        </Link>
        <div className="min-w-0 flex-1">
          <Link href={`/app/people/${otherUser.id}`} className="flex items-center gap-1.5 truncate text-sm font-bold text-white hover:text-primary-soft">
            <span className="truncate">{otherUser.display_name ?? "Member"}</span>
            {otherUser.verified_selfie || otherUser.verified_id ? (
              <VerifiedBadge idVerified={otherUser.verified_id && !otherUser.verified_selfie} />
            ) : null}
          </Link>
          <p className="truncate text-xs text-muted-2">
            {otherUser.area ?? "Abuja"}
            {otherUser.last_active_at ? ` ? active ${timeAgo(otherUser.last_active_at)}` : ""}
          </p>
        </div>
        {videoEnabled ? (
          <Button
            size="sm"
            variant="outline"
            loading={inviting}
            leftIcon={<Video className="size-4" />}
            onClick={inviteToVideo}
          >
            Video
          </Button>
        ) : null}
      </div>

      {latestSession ? (
        <div className="flex items-center justify-between gap-2 border-b border-primary/20 bg-primary/[0.06] px-4 py-2 text-xs text-primary-soft">
          <span className="flex items-center gap-1.5">
            <Info className="size-3.5" aria-hidden="true" />
            Video date {latestSession.status}
            {latestSession.scheduled_for ? ` ? ${formatDateTime(latestSession.scheduled_for)}` : ""}
          </span>
          <ButtonLink href="/app/video" size="sm" variant="ghost" className="h-7 px-2 text-[11px]">
            Open
          </ButtonLink>
        </div>
      ) : null}

      <div ref={scrollRef} className="scrollbar-thin flex-1 space-y-3 overflow-y-auto px-3.5 py-4">
        <div className="mb-2 text-center">
          <p className="inline-block rounded-full bg-white/[0.04] px-3 py-1.5 text-[11px] leading-relaxed text-muted-2">
            You matched with {otherUser.display_name ?? "this member"}. Keep money and personal
            details out of the chat.
          </p>
        </div>
        {messages.map((message) => {
          const mine = message.sender_id === currentUserId;
          return (
            <div key={message.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                  mine
                    ? "rounded-br-md bg-primary text-ink"
                    : "rounded-bl-md border border-white/8 bg-white/[0.05] text-white",
                )}
              >
                {message.body ? <p className="whitespace-pre-wrap break-words">{message.body}</p> : null}
                {message.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={message.image_url} alt="Shared photo" className="mt-1.5 max-h-64 rounded-lg object-cover" />
                ) : null}
                <p className={cn("mt-1 text-[10px]", mine ? "text-ink/60" : "text-muted-2")}>
                  {timeAgo(message.created_at)}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={send} className="border-t border-white/8 p-3">
        <div className="flex items-end gap-2">
          <label htmlFor="message-body" className="sr-only">
            Message
          </label>
          <textarea
            id="message-body"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void send(event);
              }
            }}
            rows={1}
            maxLength={2000}
            placeholder="Write a message..."
            className={cn(inputClasses, "max-h-32 min-h-11 resize-none py-2.5")}
          />
          <Button type="submit" size="icon" loading={sending} aria-label="Send message">
            <Send className="size-4" />
          </Button>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-3">
            <UnmatchButton matchId={matchId} />
            <BlockButton userId={otherUser.id} name={otherUser.display_name ?? "them"} variant="ghost" />
            <ReportButton targetUserId={otherUser.id} className="text-xs font-medium text-muted-2 hover:text-danger" />
          </div>
          <span className="text-[10px] text-muted-2">Enter to send ? Shift+Enter for a new line</span>
        </div>
      </form>
    </div>
  );
}
