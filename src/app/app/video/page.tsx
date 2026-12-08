import type { Metadata } from "next";
import { requireSubscriber } from "@/lib/auth/session";
import { getVideoSessions } from "@/lib/data/app";
import { getSiteSettings } from "@/lib/data/settings";
import { isVideoConfigured } from "@/lib/video";
import { VideoDatesBoard } from "@/components/app/video-dates";

export const metadata: Metadata = {
  title: "Video dates",
};

export const dynamic = "force-dynamic";

export default async function VideoDatesPage() {
  const state = await requireSubscriber("/app/video");
  if (!state.user) return null;

  const [sessions, settings] = await Promise.all([getVideoSessions(), getSiteSettings()]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Video dates</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          Meet face to face before you meet in person. Invites only work between matched members, and every call
          is private to the two of you.
        </p>
      </div>

      <VideoDatesBoard
        sessions={sessions}
        currentUserId={state.user.id}
        enabled={settings.features.videoDates}
        configured={isVideoConfigured()}
      />
    </div>
  );
}
