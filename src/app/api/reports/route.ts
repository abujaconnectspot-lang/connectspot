import { getApiSession, jsonOk, handleApiError, readJson, ApiError, getClientIp } from "@/lib/api";
import { reportSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { REPORT_RATE_LIMIT } from "@/lib/constants";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { notifyUser } from "@/lib/notifications";
import { logAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const session = await getApiSession();
    const payload = reportSchema.parse(await readJson(request));
    if (payload.target_user_id === session.user.id) {
      throw new ApiError("You cannot report your own profile.", 422);
    }

    const limit = await rateLimit(
      `report:${session.user.id}`,
      REPORT_RATE_LIMIT.limit,
      REPORT_RATE_LIMIT.windowSeconds,
    );
    if (!limit.success) {
      throw new ApiError("You have submitted several reports. Our team is reviewing them.", 429);
    }

    const { data: report, error } = await session.supabase
      .from("reports")
      .insert({
        reporter_id: session.user.id,
        target_user_id: payload.target_user_id,
        target_type: payload.target_type,
        target_id: payload.target_id ?? null,
        reason: payload.reason,
        details: payload.details ? payload.details : null,
      })
      .select("id")
      .single();
    if (error || !report) throw new ApiError("Could not submit that report.", 500, error?.message);

    await logAudit({
      actorId: session.user.id,
      action: "report.created",
      targetType: payload.target_type,
      targetId: payload.target_id ?? payload.target_user_id,
      metadata: { report_id: report.id, reason: payload.reason },
      ipAddress: getClientIp(request),
    });

    // Alert every admin in-app so urgent reports (underage, threats) are seen.
    const admin = createSupabaseAdminClient();
    const { data: admins } = await admin
      .from("profiles")
      .select("id")
      .eq("role", "admin")
      .eq("status", "active");
    await Promise.all(
      (admins ?? []).map((row: any) =>
        notifyUser({
          userId: row.id as string,
          type: "report",
          payload: {
            report_id: report.id,
            reason: payload.reason,
            target_user_id: payload.target_user_id,
            target: "/admin/reports",
          },
        }),
      ),
    );

    return jsonOk({ report_id: report.id });
  } catch (error) {
    return handleApiError(error);
  }
}
