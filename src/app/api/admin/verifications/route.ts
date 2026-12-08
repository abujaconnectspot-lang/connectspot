import { requireApiModerator, jsonOk, handleApiError, readJson, ApiError, getClientIp } from "@/lib/api";
import { adminVerificationSchema } from "@/lib/validation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { logAudit } from "@/lib/audit";
import { notifyUser } from "@/lib/notifications";
import { sendVerificationEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const session = await requireApiModerator();
    const payload = adminVerificationSchema.parse(await readJson(request));
    const admin = createSupabaseAdminClient();

    const { data: verification } = await admin
      .from("verification_requests")
      .select("*")
      .eq("id", payload.request_id)
      .maybeSingle();
    if (!verification) throw new ApiError("Verification request not found.", 404);

    const approved = payload.action === "approve";
    const { error } = await admin
      .from("verification_requests")
      .update({
        status: approved ? "approved" : "rejected",
        reviewed_by: session.user.id,
        reviewed_at: new Date().toISOString(),
        notes: payload.note || null,
      })
      .eq("id", payload.request_id);
    if (error) throw new ApiError("Could not update that request.", 500, error.message);

    if (approved) {
      await admin
        .from("profiles")
        .update(verification.type === "id" ? { verified_id: true } : { verified_selfie: true })
        .eq("id", verification.user_id);
    }

    const { data: profile } = await admin
      .from("profiles")
      .select("display_name")
      .eq("id", verification.user_id)
      .maybeSingle();

    await notifyUser({
      userId: verification.user_id as string,
      type: "verification",
      payload: {
        approved,
        note: payload.note ?? null,
        target: "/app/verification",
      },
      push: {
        title: approved ? "You're verified" : "Verification update",
        body: approved
          ? "Your verified badge is now live."
          : "We could not approve your last verification request.",
        url: "/app/verification",
      },
    });

    const { data: authUser } = await admin.auth.admin.getUserById(verification.user_id as string);
    if (authUser?.user?.email) {
      void sendVerificationEmail(authUser.user.email, approved);
    }

    await logAudit({
      actorId: session.user.id,
      action: `verification.${payload.action}`,
      targetType: "verification_request",
      targetId: payload.request_id,
      metadata: { user_id: verification.user_id, display_name: profile?.display_name ?? null },
      ipAddress: getClientIp(request),
    });

    return jsonOk({ approved });
  } catch (error) {
    return handleApiError(error);
  }
}
