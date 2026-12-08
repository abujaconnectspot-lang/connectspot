import { requireApiAdmin, jsonOk, handleApiError, readJson, ApiError, getClientIp } from "@/lib/api";
import { adminSettingsSchema } from "@/lib/validation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { logAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const session = await requireApiAdmin();
    const payload = adminSettingsSchema.parse(await readJson(request));
    const admin = createSupabaseAdminClient();

    const rows = [
      { key: "announcement", value: payload.announcement },
      { key: "feature_flags", value: payload.features },
      { key: "pricing_note", value: { text: payload.pricingNote || "" } },
    ];

    for (const row of rows) {
      const { error } = await admin.from("app_settings").upsert(
        { key: row.key, value: row.value },
        { onConflict: "key" },
      );
      if (error) throw new ApiError(`Could not save ${row.key}.`, 500, error.message);
    }

    await logAudit({
      actorId: session.user.id,
      action: "settings.updated",
      targetType: "app_settings",
      metadata: { features: payload.features, announcement_enabled: payload.announcement.enabled },
      ipAddress: getClientIp(request),
    });

    return jsonOk({ saved: true });
  } catch (error) {
    return handleApiError(error);
  }
}
