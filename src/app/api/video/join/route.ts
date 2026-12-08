import { requireApiSubscriber, jsonOk, handleApiError, readJson, ApiError } from "@/lib/api";
import { getVideoProvider, isVideoConfigured, videoRoomUrl } from "@/lib/video";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { z } from "zod";

export const dynamic = "force-dynamic";

const joinSchema = z.object({ session_id: z.string().uuid() });

/**
 * Build a joinable video-date link. The room URL and a short-lived meeting token
 * are only returned to signed-in members who belong to the underlying match.
 */
export async function POST(request: Request) {
  try {
    const session = await requireApiSubscriber();
    const { session_id } = joinSchema.parse(await readJson(request));

    const { data: videoSession } = await session.supabase
      .from("video_sessions")
      .select("*")
      .eq("id", session_id)
      .maybeSingle();
    if (!videoSession) throw new ApiError("That video date could not be found.", 404);

    const { data: match } = await session.supabase
      .from("matches")
      .select("id, user_a, user_b, status")
      .eq("id", videoSession.match_id as string)
      .maybeSingle();
    if (!match || (match.user_a !== session.user.id && match.user_b !== session.user.id)) {
      throw new ApiError("You are not part of this conversation.", 403);
    }
    if (match.status !== "active") throw new ApiError("This match is no longer active.", 409);
    if (!["accepted", "active", "scheduled"].includes(videoSession.status as string)) {
      throw new ApiError("This video date has not been accepted yet.", 409);
    }

    const roomUrl = videoRoomUrl(videoSession.room_name as string | null);
    if (!isVideoConfigured() || !roomUrl) {
      return jsonOk({
        configured: false,
        room_url: null,
        token: null,
        message:
          "A video provider is not configured on this deployment yet. The invite is saved, but joining will be enabled once Daily (or another provider) is connected.",
      });
    }

    const provider = getVideoProvider();
    const token = await provider.createMeetingToken(
      videoSession.room_name as string,
      session.profile.display_name ?? "Member",
      videoSession.created_by === session.user.id,
    );

    if (videoSession.status === "accepted") {
      const admin = createSupabaseAdminClient();
      await admin
        .from("video_sessions")
        .update({ status: "active", started_at: new Date().toISOString() })
        .eq("id", session_id);
    }

    return jsonOk({
      configured: true,
      room_url: roomUrl,
      token,
      url: token ? `${roomUrl}?t=${encodeURIComponent(token)}` : roomUrl,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
