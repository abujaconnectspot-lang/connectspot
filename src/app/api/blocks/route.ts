import { requireApiSubscriber, jsonOk, handleApiError, readJson, ApiError } from "@/lib/api";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { z } from "zod";

export const dynamic = "force-dynamic";

const schema = z.object({ target_user_id: z.string().uuid() });

export async function POST(request: Request) {
  try {
    const session = await requireApiSubscriber();
    const { target_user_id } = schema.parse(await readJson(request));
    if (target_user_id === session.user.id) throw new ApiError("You cannot block yourself.", 422);

    const { error } = await session.supabase.from("blocks").insert({
      blocker_id: session.user.id,
      blocked_id: target_user_id,
    });
    if (error && error.code !== "23505") {
      throw new ApiError("Could not block that member.", 500, error.message);
    }

    // Close any shared conversation so both members stop seeing each other.
    const admin = createSupabaseAdminClient();
    const low = session.user.id < target_user_id ? session.user.id : target_user_id;
    const high = session.user.id < target_user_id ? target_user_id : session.user.id;
    await admin
      .from("matches")
      .update({ status: "unmatched", unmatched_at: new Date().toISOString(), unmatched_by: session.user.id })
      .eq("user_a", low)
      .eq("user_b", high)
      .eq("status", "active");

    await session.supabase.from("likes").delete().eq("liker_id", session.user.id).eq("likee_id", target_user_id);
    await session.supabase.from("likes").delete().eq("liker_id", target_user_id).eq("likee_id", session.user.id);

    return jsonOk({ blocked: true });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await requireApiSubscriber();
    const { target_user_id } = schema.parse(await readJson(request));
    const { error } = await session.supabase
      .from("blocks")
      .delete()
      .eq("blocker_id", session.user.id)
      .eq("blocked_id", target_user_id);
    if (error) throw new ApiError("Could not unblock that member.", 500, error.message);
    return jsonOk({ blocked: false });
  } catch (error) {
    return handleApiError(error);
  }
}
