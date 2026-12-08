import { requireApiModerator, jsonOk, handleApiError, readJson, ApiError, getClientIp } from "@/lib/api";
import { adminReportSchema } from "@/lib/validation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { logAudit } from "@/lib/audit";
import { notifyUser } from "@/lib/notifications";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const session = await requireApiModerator();
    const payload = adminReportSchema.parse(await readJson(request));
    const admin = createSupabaseAdminClient();

    const { data: report } = await admin.from("reports").select("*").eq("id", payload.report_id).maybeSingle();
    if (!report) throw new ApiError("Report not found.", 404);

    const status = payload.action === "review" ? "reviewing" : payload.action === "resolve" ? "resolved" : "dismissed";
    const { error } = await admin
      .from("reports")
      .update({
        status,
        resolution_note: payload.note || null,
        resolved_by: payload.action === "review" ? null : session.user.id,
        resolved_at: payload.action === "review" ? null : new Date().toISOString(),
      })
      .eq("id", payload.report_id);
    if (error) throw new ApiError("Could not update that report.", 500, error.message);

    if (payload.suspend_target && (payload.action === "resolve" || payload.action === "review")) {
      await admin
        .from("profiles")
        .update({ status: "suspended" })
        .eq("id", report.target_user_id)
        .eq("role", "member");
      await notifyUser({
        userId: report.target_user_id as string,
        type: "moderation",
        payload: {
          reason: report.reason,
          note: payload.note ?? "Your account is under review.",
          target: "/suspended",
        },
      });
    }

    await notifyUser({
      userId: report.reporter_id as string,
      type: "report_update",
      payload: {
        report_id: report.id,
        status,
        note: payload.note ?? null,
        target: "/app/safety",
      },
    });

    await logAudit({
      actorId: session.user.id,
      action: `report.${payload.action}`,
      targetType: "report",
      targetId: payload.report_id,
      metadata: { note: payload.note ?? null, suspend_target: payload.suspend_target ?? false },
      ipAddress: getClientIp(request),
    });

    return jsonOk({ status });
  } catch (error) {
    return handleApiError(error);
  }
}
