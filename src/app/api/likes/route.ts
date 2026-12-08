import { getApiSession, requireApiSubscriber, jsonOk, handleApiError, readJson, ApiError } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { LIKE_RATE_LIMIT } from "@/lib/constants";
import { notifyUser } from "@/lib/notifications";
import { sendMatchEmail } from "@/lib/email";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { z } from "zod";

export const dynamic = "force-dynamic";

const schema = z.object({
  target_user_id: z.string().uuid(),
  type: z.enum(["like", "super_like"]).default("like"),
});

export async function POST(request: Request) {
  try {
    const session = await requireApiSubscriber();
    const { target_user_id, type } = schema.parse(await readJson(request));

    if (target_user_id === session.user.id) throw new ApiError("You cannot like your own profile.", 422);

    const limit = await rateLimit(`like:${session.user.id}`, LIKE_RATE_LIMIT.limit, LIKE_RATE_LIMIT.windowSeconds);
    if (!limit.success) {
      throw new ApiError("You are liking people very quickly. Take a short break and try again.", 429);
    }

    const admin = createSupabaseAdminClient();
    const { data: target } = await admin
      .from("profiles")
      .select("id, display_name, status, onboarded_at, notification_preferences")
      .eq("id", target_user_id)
      .maybeSingle();
    if (!target || target.status !== "active" || !target.onboarded_at) {
      throw new ApiError("That profile is not available.", 404);
    }

    const { data: block } = await session.supabase
      .from("blocks")
      .select("blocker_id")
      .or(
        `and(blocker_id.eq.${session.user.id},blocked_id.eq.${target_user_id}),and(blocker_id.eq.${target_user_id},blocked_id.eq.${session.user.id})`,
      )
      .maybeSingle();
    if (block) throw new ApiError("You cannot interact with this member.", 403);

    const { error } = await session.supabase.from("likes").insert({
      liker_id: session.user.id,
      likee_id: target_user_id,
      type,
    });
    if (error && error.code !== "23505") {
      throw new ApiError("Could not save your like.", 500, error.message);
    }

    let matched = false;
    let matchId: string | null = null;

    const { data: reciprocal } = await session.supabase
      .from("likes")
      .select("liker_id")
      .eq("liker_id", target_user_id)
      .eq("likee_id", session.user.id)
      .maybeSingle();

    if (reciprocal) {
      matched = true;
      const low = session.user.id < target_user_id ? session.user.id : target_user_id;
      const high = session.user.id < target_user_id ? target_user_id : session.user.id;
      const { data: match } = await session.supabase
        .from("matches")
        .select("id")
        .eq("user_a", low)
        .eq("user_b", high)
        .maybeSingle();
      matchId = (match?.id as string | undefined) ?? null;

      const preferences = (target.notification_preferences ?? {}) as { matches?: boolean };
      if (preferences.matches !== false && session.user.email) {
        void sendMatchEmail(
          session.user.email,
          session.profile.display_name ?? "there",
          (target.display_name as string | null) ?? "your match",
        );
      }
    } else {
      await notifyUser({
        userId: target_user_id,
        type: type === "super_like" ? "super_like" : "like",
        payload: {
          user_id: session.user.id,
          display_name: session.profile.display_name,
          area: session.profile.area,
          target: "/app/likes",
        },
        push: {
          title: type === "super_like" ? "Someone super liked you" : "You have a new like",
          body: `${session.profile.display_name ?? "A member"} liked your profile.`,
          url: "/app/likes",
        },
      });
    }

    return jsonOk({ matched, match_id: matchId, type });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getApiSession();
    const { target_user_id } = schema.pick({ target_user_id: true }).parse(await readJson(request));
    const { error } = await session.supabase
      .from("likes")
      .delete()
      .eq("liker_id", session.user.id)
      .eq("likee_id", target_user_id);
    if (error) throw new ApiError("Could not remove that like.", 500, error.message);
    return jsonOk({ removed: true });
  } catch (error) {
    return handleApiError(error);
  }
}
