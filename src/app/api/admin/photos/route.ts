import { requireApiModerator, jsonOk, handleApiError, readJson, ApiError, getClientIp } from "@/lib/api";
import { adminModerationSchema } from "@/lib/validation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { logAudit } from "@/lib/audit";
import { notifyUser } from "@/lib/notifications";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const session = await requireApiModerator();
    const payload = adminModerationSchema.parse(await readJson(request));
    const admin = createSupabaseAdminClient();

    const { data: photo } = await admin.from("photos").select("*").eq("id", payload.user_id).maybeSingle();
    if (!photo) throw new ApiError("Photo not found.", 404);

    const approved = payload.action === "approve";
    const { error } = await admin
      .from("photos")
      .update({
        moderation_status: approved ? "approved" : "rejected",
        moderation_reason: payload.note || (approved ? null : "Did not meet photo guidelines"),
      })
      .eq("id", payload.user_id);
    if (error) throw new ApiError("Could not moderate that photo.", 500, error.message);

    await notifyUser({
      userId: photo.user_id as string,
      type: "photo_moderation",
      payload: {
        approved,
        note: payload.note ?? null,
        target: "/app/profile",
      },
    });

    await logAudit({
      actorId: session.user.id,
      action: `photo.${payload.action}`,
      targetType: "photo",
      targetId: payload.user_id,
      metadata: { user_id: photo.user_id, note: payload.note ?? null },
      ipAddress: getClientIp(request),
    });

    return jsonOk({ approved });
  } catch (error) {
    return handleApiError(error);
  }
}
