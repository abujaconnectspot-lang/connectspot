import { requireApiSubscriber, jsonOk, handleApiError, readJson, ApiError } from "@/lib/api";
import { messageSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { MESSAGE_RATE_LIMIT } from "@/lib/constants";
import { containsBlockedContactDetails } from "@/lib/moderation";
import { notifyUser } from "@/lib/notifications";
import { sanitizeText } from "@/lib/utils";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { z } from "zod";

export const dynamic = "force-dynamic";

const schema = messageSchema.and(z.object({ match_id: z.string().uuid() }));

export async function POST(request: Request) {
  try {
    const session = await requireApiSubscriber();
    const payload = schema.parse(await readJson(request));

    const limit = await rateLimit(
      `message:${session.user.id}`,
      MESSAGE_RATE_LIMIT.limit,
      MESSAGE_RATE_LIMIT.windowSeconds,
    );
    if (!limit.success) {
      throw new ApiError("You are sending messages quickly. Give it a moment.", 429);
    }

    const { data: match } = await session.supabase
      .from("matches")
      .select("id, user_a, user_b, status")
      .eq("id", payload.match_id)
      .maybeSingle();
    if (!match || match.status !== "active") {
      throw new ApiError("This conversation is closed.", 404);
    }
    if (match.user_a !== session.user.id && match.user_b !== session.user.id) {
      throw new ApiError("You are not part of this conversation.", 403);
    }

    if (payload.image_path && !payload.image_path.startsWith(`${session.user.id}/`)) {
      throw new ApiError("That attachment is not yours.", 403);
    }

    const body = payload.body ? sanitizeText(payload.body, 2000) : null;
    const flagged = body ? containsBlockedContactDetails(body) : false;
    const flagReasons = flagged ? ["possible_off_platform_contact"] : [];

    const { data: message, error } = await session.supabase
      .from("messages")
      .insert({
        match_id: payload.match_id,
        sender_id: session.user.id,
        body,
        image_path: payload.image_path ?? null,
        flagged,
        flag_reasons: flagReasons,
      })
      .select("*")
      .single();
    if (error || !message) throw new ApiError("Could not send that message.", 500, error?.message);

    const otherId = match.user_a === session.user.id ? (match.user_b as string) : (match.user_a as string);
    const admin = createSupabaseAdminClient();
    const { data: other } = await admin
      .from("profiles")
      .select("display_name, notification_preferences")
      .eq("id", otherId)
      .maybeSingle();
    const preferences = (other?.notification_preferences ?? {}) as {
      messages?: boolean;
      email?: boolean;
      push?: boolean;
    };
    if (preferences.messages !== false) {
      await notifyUser({
        userId: otherId,
        type: "message",
        payload: {
          match_id: payload.match_id,
          sender_id: session.user.id,
          preview: body ? body.slice(0, 80) : "Photo",
          target: `/app/matches/${payload.match_id}`,
        },
        push: preferences.push === false
          ? undefined
          : {
              title: session.profile.display_name ?? "New message",
              body: body ? body.slice(0, 120) : "Sent you a photo",
              url: `/app/matches/${payload.match_id}`,
            },
      });
    }

    await session.supabase.from("match_reads").upsert(
      { match_id: payload.match_id, user_id: session.user.id, last_read_at: new Date().toISOString() },
      { onConflict: "match_id,user_id" },
    );

    return jsonOk({ message });
  } catch (error) {
    return handleApiError(error);
  }
}
