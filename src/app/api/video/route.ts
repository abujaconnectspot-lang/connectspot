import { requireApiSubscriber, jsonOk, handleApiError, readJson, ApiError } from "@/lib/api";
import { getSiteSettings } from "@/lib/data/settings";
import { getVideoProvider, isVideoConfigured, videoRoomName } from "@/lib/video";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { notifyUser } from "@/lib/notifications";
import { z } from "zod";

export const dynamic = "force-dynamic";

const createSchema = z.object({ match_id: z.string().uuid() });
const updateSchema = z.object({
  session_id: z.string().uuid(),
  action: z.enum(["accept", "decline", "start", "end", "cancel"]),
});

export async function POST(request: Request) {
  try {
    const session = await requireApiSubscriber();
    const { match_id } = createSchema.parse(await readJson(request));

    const settings = await getSiteSettings();
    if (!settings.features.videoDates) {
      throw new ApiError("Video dates are not enabled on this deployment yet.", 403);
    }

    const { data: match } = await session.supabase
      .from("matches")
      .select("id, user_a, user_b, status")
      .eq("id", match_id)
      .maybeSingle();
    if (!match || match.status !== "active") throw new ApiError("Conversation not found.", 404);
    if (match.user_a !== session.user.id && match.user_b !== session.user.id) {
      throw new ApiError("You are not part of this conversation.", 403);
    }

    const otherId = match.user_a === session.user.id ? (match.user_b as string) : (match.user_a as string);
    const provider = getVideoProvider();
    const roomName = videoRoomName(match_id);
    const room = await provider.createRoom(roomName, new Date(Date.now() + 60 * 60 * 1000));

    const { data: videoSession, error } = await session.supabase
      .from("video_sessions")
      .insert({
        match_id,
        room_name: room.roomName,
        status: "invited",
        created_by: session.user.id,
      })
      .select("*")
      .single();

    if (error || !videoSession) {
      if (provider.name !== "mock") await provider.deleteRoom(room.roomName);
      throw new ApiError("Could not create that video date.", 500, error?.message);
    }

    await notifyUser({
      userId: otherId,
      type: "video_invite",
      payload: {
        match_id,
        session_id: videoSession.id,
        from: session.profile.display_name,
        target: "/app/video",
      },
      push: {
        title: "Video date invite",
        body: `${session.profile.display_name ?? "Your match"} invited you to a video date.`,
        url: "/app/video",
      },
    });

    return jsonOk({
      session: videoSession,
      room_url: room.roomUrl,
      provider: room.provider,
      configured: isVideoConfigured(),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await requireApiSubscriber();
    const { session_id, action } = updateSchema.parse(await readJson(request));

    const { data: existing } = await session.supabase
      .from("video_sessions")
      .select("*")
      .eq("id", session_id)
      .maybeSingle();
    if (!existing) throw new ApiError("Video date not found.", 404);

    const { data: match } = await session.supabase
      .from("matches")
      .select("user_a, user_b")
      .eq("id", existing.match_id as string)
      .maybeSingle();
    if (!match || (match.user_a !== session.user.id && match.user_b !== session.user.id)) {
      throw new ApiError("You are not part of this conversation.", 403);
    }

    const now = new Date().toISOString();
    const updates: Record<string, unknown> = {};
    if (action === "accept") {
      updates.status = "accepted";
      updates.accepted_at = now;
    } else if (action === "decline") {
      updates.status = "declined";
    } else if (action === "start") {
      updates.status = "active";
      updates.started_at = now;
    } else if (action === "end") {
      updates.status = "ended";
      updates.ended_at = now;
    } else {
      updates.status = "canceled";
      updates.ended_at = now;
    }

    const { data: updated, error } = await session.supabase
      .from("video_sessions")
      .update(updates)
      .eq("id", session_id)
      .select("*")
      .single();
    if (error) throw new ApiError("Could not update that video date.", 500, error.message);

    if (["end", "cancel", "decline"].includes(action) && existing.room_name && isVideoConfigured()) {
      void getVideoProvider().deleteRoom(existing.room_name as string);
    }

    return jsonOk({ session: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
