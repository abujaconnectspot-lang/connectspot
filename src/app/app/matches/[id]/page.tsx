import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireSubscriber } from "@/lib/auth/session";
import { getMatchDetail } from "@/lib/data/app";
import { getSiteSettings } from "@/lib/data/settings";
import { ChatPanel } from "@/components/app/chat-panel";

export const metadata: Metadata = {
  title: "Conversation",
};

export const dynamic = "force-dynamic";

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const state = await requireSubscriber("/app/matches");
  if (!state.user) return null;

  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const [detail, settings] = await Promise.all([getMatchDetail(id), getSiteSettings()]);
  if (!detail) notFound();

  return (
    <div>
      <Link
        href="/app/matches"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-white"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> All matches
      </Link>
      <ChatPanel
        matchId={detail.id}
        currentUserId={state.user.id}
        otherUser={detail.other_user}
        initialMessages={detail.messages}
        videoSessions={detail.video_sessions}
        videoEnabled={settings.features.videoDates}
      />
    </div>
  );
}
