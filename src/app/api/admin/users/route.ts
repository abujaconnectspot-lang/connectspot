import { requireApiAdmin, jsonOk, handleApiError, readJson, ApiError, getClientIp } from "@/lib/api";
import { adminUserActionSchema } from "@/lib/validation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { logAudit } from "@/lib/audit";
import { notifyUser } from "@/lib/notifications";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const session = await requireApiAdmin();
    const payload = adminUserActionSchema.parse(await readJson(request));
    if (payload.user_id === session.user.id && ["ban", "suspend", "remove_role"].includes(payload.action)) {
      throw new ApiError("You cannot apply that action to your own account.", 422);
    }

    const admin = createSupabaseAdminClient();
    const { data: target } = await admin
      .from("profiles")
      .select("id, role, status, display_name")
      .eq("id", payload.user_id)
      .maybeSingle();
    if (!target) throw new ApiError("Member not found.", 404);

    let update: Record<string, unknown> = {};
    switch (payload.action) {
      case "suspend":
        update = { status: "suspended" };
        break;
      case "ban":
        update = { status: "banned" };
        break;
      case "reinstate":
        update = { status: "active" };
        break;
      case "make_moderator":
        update = { role: "moderator" };
        break;
      case "make_admin":
        update = { role: "admin" };
        break;
      case "remove_role":
        update = { role: "member" };
        break;
    }

    const { error } = await admin.from("profiles").update(update).eq("id", payload.user_id);
    if (error) throw new ApiError("Could not update that member.", 500, error.message);

    if (payload.action === "suspend" || payload.action === "ban") {
      await notifyUser({
        userId: payload.user_id,
        type: "moderation",
        payload: {
          action: payload.action,
          note: payload.note ?? null,
          target: payload.action === "suspend" ? "/suspended" : "/login",
        },
      });
    } else if (payload.action === "reinstate") {
      await notifyUser({
        userId: payload.user_id,
        type: "moderation",
        payload: { action: "reinstate", note: payload.note ?? null, target: "/app/discover" },
      });
    }

    await logAudit({
      actorId: session.user.id,
      action: `user.${payload.action}`,
      targetType: "profile",
      targetId: payload.user_id,
      metadata: { note: payload.note ?? null, previous_role: target.role, previous_status: target.status },
      ipAddress: getClientIp(request),
    });

    return jsonOk({ updated: true });
  } catch (error) {
    return handleApiError(error);
  }
}
