import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  Bell,
  CreditCard,
  Heart,
  MessageCircle,
  ShieldAlert,
  Sparkles,
  Video,
} from "lucide-react";
import { requireOnboarded } from "@/lib/auth/session";
import { getNotifications } from "@/lib/data/app";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { EnablePushButton, MarkAllReadButton } from "@/components/app/actions";
import { cn, timeAgo } from "@/lib/utils";
import type { Notification } from "@/types";

export const metadata: Metadata = {
  title: "Notifications",
};

export const dynamic = "force-dynamic";

const ICONS: Record<string, typeof Bell> = {
  like: Heart,
  super_like: Sparkles,
  match: MessageCircle,
  message: MessageCircle,
  video_invite: Video,
  verification: BadgeCheck,
  photo_moderation: BadgeCheck,
  moderation: ShieldAlert,
  report: ShieldAlert,
  report_update: ShieldAlert,
  billing: CreditCard,
};

function describe(notification: Notification) {
  const payload = notification.payload ?? {};
  const name = typeof payload.display_name === "string" ? payload.display_name : null;
  const preview = typeof payload.preview === "string" ? payload.preview : null;
  const note = typeof payload.note === "string" ? payload.note : null;

  switch (notification.type) {
    case "like":
      return `${name ?? "Someone"} liked your profile.`;
    case "super_like":
      return `${name ?? "Someone"} sent you a super like.`;
    case "match":
      return name ? `You matched with ${name}.` : "You have a new match.";
    case "message":
      return preview ? `New message: ${preview}` : "You have a new message.";
    case "video_invite":
      return name ? `${name} invited you to a video date.` : "You have a video date invite.";
    case "verification":
      return payload.approved === true
        ? "Your verification was approved."
        : "Your verification request needs attention.";
    case "photo_moderation":
      return payload.approved === true
        ? "A photo was approved and is now live."
        : "A photo was rejected. Check photo guidelines.";
    case "moderation":
      return note ?? "Your account has a moderation update.";
    case "report":
      return "A new report needs moderator review.";
    case "report_update":
      return note ? `Report update: ${note}` : "Your report has been reviewed.";
    case "billing":
      return note ?? "There is an update on your membership.";
    default:
      return "You have a new notification.";
  }
}

function targetFor(notification: Notification) {
  const target = notification.payload?.target;
  return typeof target === "string" && target.startsWith("/") ? target : null;
}

export default async function NotificationsPage() {
  await requireOnboarded();
  const notifications = await getNotifications(80);
  const unread = notifications.filter((item) => !item.read_at).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">Notifications</h1>
          <p className="mt-1 text-sm text-muted">
            {unread > 0 ? `${unread} unread update${unread === 1 ? "" : "s"}.` : "You are all caught up."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <EnablePushButton />
          <MarkAllReadButton />
        </div>
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="size-6" />}
          title="No notifications yet"
          description="Likes, matches, messages and moderation updates will appear here."
          action={<ButtonLink href="/app/discover">Discover people</ButtonLink>}
        />
      ) : (
        <div className="divide-y divide-white/8 overflow-hidden rounded-card border border-white/10 bg-surface/50">
          {notifications.map((notification) => {
            const Icon = ICONS[notification.type] ?? Bell;
            const target = targetFor(notification);
            const content = (
              <>
                <span
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-xl border",
                    notification.read_at
                      ? "border-white/10 bg-white/[0.02] text-muted-2"
                      : "border-pink-border bg-primary/10 text-primary",
                  )}
                >
                  <Icon className="size-4.5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className={cn("text-sm", notification.read_at ? "text-muted" : "font-semibold text-white")}>
                      {describe(notification)}
                    </p>
                    {!notification.read_at ? (
                      <Badge variant="soft" className="shrink-0">
                        New
                      </Badge>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[11px] text-muted-2">{timeAgo(notification.created_at)}</p>
                </div>
              </>
            );

            return target ? (
              <Link
                key={notification.id}
                href={target}
                className="flex items-start gap-3.5 p-4 transition-colors hover:bg-white/[0.04]"
              >
                {content}
              </Link>
            ) : (
              <div key={notification.id} className="flex items-start gap-3.5 p-4">
                {content}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
