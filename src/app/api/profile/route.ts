import { getApiSession, jsonOk, handleApiError, readJson, ApiError } from "@/lib/api";
import { profileUpdateSchema, preferencesSchema } from "@/lib/validation";
import { getSiteSettings } from "@/lib/data/settings";
import { isSupabaseAdminConfigured } from "@/lib/server/env";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  try {
    const session = await getApiSession();
    const body = (await readJson(request)) as Record<string, unknown>;
    const profilePayload = profileUpdateSchema.parse(body);

    if (profilePayload.incognito) {
      const settings = await getSiteSettings();
      if (!settings.features.incognito) {
        throw new ApiError("Incognito mode is not enabled on this deployment yet.", 403);
      }
    }

    const { error } = await session.supabase
      .from("profiles")
      .update(profilePayload)
      .eq("id", session.user.id);
    if (error) throw new ApiError("Could not update your profile.", 500, error.message);

    if (body.preferences && isSupabaseAdminConfigured()) {
      const preferences = preferencesSchema.parse(body.preferences);
      const { error: preferenceError } = await session.supabase.from("preferences").upsert(
        { user_id: session.user.id, ...preferences },
        { onConflict: "user_id" },
      );
      if (preferenceError) {
        throw new ApiError("Profile updated, but preferences could not be saved.", 500, preferenceError.message);
      }
    }

    return jsonOk({ updated: true });
  } catch (error) {
    return handleApiError(error);
  }
}
