import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getApiSession, jsonOk, handleApiError, readJson, ApiError } from "@/lib/api";
import { onboardingSchema } from "@/lib/validation";
import { LEGAL_VERSION, MIN_PHOTOS } from "@/lib/constants";
import { sendWelcomeEmail } from "@/lib/email";
import { logAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const session = await getApiSession();
    if (session.profile.status !== "active") {
      throw new ApiError("This account cannot complete onboarding.", 403);
    }

    const payload = onboardingSchema.parse(await readJson(request));
    const admin = createSupabaseAdminClient();

    // Photos must belong to the member and still exist.
    const { data: photos, error: photoError } = await admin
      .from("photos")
      .select("id, user_id")
      .in("id", payload.photo_ids)
      .eq("user_id", session.user.id);
    if (photoError) throw new ApiError("Could not verify your photos.", 500, photoError.message);
    if (!photos || photos.length < MIN_PHOTOS) {
      throw new ApiError("Add at least two photos before publishing your profile.", 422);
    }

    const now = new Date().toISOString();
    const { error: updateError } = await admin
      .from("profiles")
      .update({
        display_name: payload.display_name,
        dob: payload.dob,
        gender: payload.gender,
        looking_for: payload.looking_for,
        area: payload.area || payload.city || null,
        country: payload.country || null,
        state: payload.state || null,
        city: payload.city || null,
        neighbourhood: payload.neighbourhood || null,
        bio: payload.bio,
        interests: payload.interests,
        intent: payload.intent,
        religion: payload.religion || null,
        education: payload.education || null,
        occupation: payload.occupation || null,
        onboarded_at: session.profile.onboarded_at ?? now,
        last_active_at: now,
      })
      .eq("id", session.user.id);
    if (updateError) throw new ApiError("Could not save your profile.", 500, updateError.message);

    const { error: preferenceError } = await admin.from("preferences").upsert(
      {
        user_id: session.user.id,
        age_min: payload.preferences.age_min,
        age_max: payload.preferences.age_max,
        areas: payload.preferences.areas,
        intents: payload.preferences.intents,
        religions: payload.preferences.religions ?? [],
        education: payload.preferences.education ?? [],
        verified_only: payload.preferences.verified_only,
        distance_km: payload.preferences.distance_km,
      },
      { onConflict: "user_id" },
    );
    if (preferenceError) {
      throw new ApiError("Your profile saved but preferences could not be stored.", 500, preferenceError.message);
    }

    await admin.from("consents").insert([
      {
        user_id: session.user.id,
        kind: "terms",
        version: LEGAL_VERSION,
        accepted: true,
        user_agent: request.headers.get("user-agent")?.slice(0, 500) ?? null,
      },
      {
        user_id: session.user.id,
        kind: "privacy",
        version: LEGAL_VERSION,
        accepted: true,
        user_agent: request.headers.get("user-agent")?.slice(0, 500) ?? null,
      },
    ]);

    await logAudit({
      actorId: session.user.id,
      action: "profile.onboarded",
      targetType: "profile",
      targetId: session.user.id,
    });

    if (session.user.email) {
      void sendWelcomeEmail(session.user.email, payload.display_name);
    }

    return jsonOk({ onboarded: true });
  } catch (error) {
    return handleApiError(error);
  }
}
