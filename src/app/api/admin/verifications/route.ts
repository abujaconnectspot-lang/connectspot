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

    // Prevent users from approving/rejecting/revoking their own verification.
    if (verification.user_id === session.user.id) {
      throw new ApiError("You cannot review your own verification request.", 403);
    }

    const now = new Date().toISOString();
    const note = payload.note?.trim() || null;

    if (payload.action === "approve") {
      if (verification.status !== "pending") {
        throw new ApiError("Only pending verification requests can be approved.", 409);
      }

      const { error } = await admin
        .from("verification_requests")
        .update({
          status: "approved",
          reviewed_by: session.user.id,
          reviewed_at: now,
          notes: note,
          rejection_reason: null,
        })
        .eq("id", payload.request_id);
      if (error) throw new ApiError("Could not update that request.", 500, error.message);

      // Only selfie verification grants the selfie badge (ID handled separately).
      if (verification.type === "selfie") {
        await admin.from("profiles").update({ verified_selfie: true }).eq("id", verification.user_id);
      } else {
        await admin.from("profiles").update({ verified_id: true }).eq("id", verification.user_id);
      }

      await notifyUser({
        userId: verification.user_id as string,
        type: "verification",
        payload: { approved: true, status: "approved", request_id: payload.request_id, note, target: "/app/verification" },
        push: { title: "You're verified", body: "Your verification was approved and your badge is now live.", url: "/app/verification" },
      });

      const { data: authUser } = await admin.auth.admin.getUserById(verification.user_id as string);
      if (authUser?.user?.email) {
        void sendVerificationEmail(authUser.user.email, "approved", note);
      }

      await logAudit({
        actorId: session.user.id,
        action: "verification.approve",
        targetType: "verification_request",
        targetId: payload.request_id,
        metadata: { user_id: verification.user_id, type: verification.type },
        ipAddress: getClientIp(request),
      });

      return jsonOk({ approved: true, status: "approved" });
    }

    if (payload.action === "reject") {
      if (verification.status !== "pending") {
        throw new ApiError("Only pending verification requests can be rejected.", 409);
      }
      if (!note) throw new ApiError("A rejection reason is required.", 400);

      const { error } = await admin
        .from("verification_requests")
        .update({
          status: "rejected",
          reviewed_by: session.user.id,
          reviewed_at: now,
          notes: note,
          rejection_reason: note,
        })
        .eq("id", payload.request_id);
      if (error) throw new ApiError("Could not update that request.", 500, error.message);

      await notifyUser({
        userId: verification.user_id as string,
        type: "verification",
        payload: { approved: false, status: "rejected", request_id: payload.request_id, reason: note, target: "/app/verification" },
        push: { title: "Verification update", body: "Your verification request was not approved. Check the reason and try again.", url: "/app/verification" },
      });

      const { data: authUser } = await admin.auth.admin.getUserById(verification.user_id as string);
      if (authUser?.user?.email) {
        void sendVerificationEmail(authUser.user.email, "rejected", note);
      }

      await logAudit({
        actorId: session.user.id,
        action: "verification.reject",
        targetType: "verification_request",
        targetId: payload.request_id,
        metadata: { user_id: verification.user_id, type: verification.type, reason: note },
        ipAddress: getClientIp(request),
      });

      return jsonOk({ approved: false, status: "rejected" });
    }

    // revoke
    if (verification.status !== "approved") {
      throw new ApiError("Only approved verifications can be revoked.", 409);
    }
    if (!note) throw new ApiError("A revocation reason is required.", 400);

    const { error } = await admin
      .from("verification_requests")
      .update({
        status: "revoked",
        reviewed_by: session.user.id,
        reviewed_at: now,
        notes: note,
        rejection_reason: note,
      })
      .eq("id", payload.request_id);
    if (error) throw new ApiError("Could not revoke that verification.", 500, error.message);

    if (verification.type === "selfie") {
      await admin.from("profiles").update({ verified_selfie: false }).eq("id", verification.user_id);
    } else {
      await admin.from("profiles").update({ verified_id: false }).eq("id", verification.user_id);
    }

    await notifyUser({
      userId: verification.user_id as string,
      type: "verification",
      payload: { approved: false, status: "revoked", request_id: payload.request_id, reason: note, target: "/app/verification" },
      push: { title: "Verification badge removed", body: "Your verification badge was removed. Open the app for details.", url: "/app/verification" },
    });

    const { data: authUser } = await admin.auth.admin.getUserById(verification.user_id as string);
    if (authUser?.user?.email) {
      void sendVerificationEmail(authUser.user.email, "revoked", note);
    }

    await logAudit({
      actorId: session.user.id,
      action: "verification.revoke",
      targetType: "verification_request",
      targetId: payload.request_id,
      metadata: { user_id: verification.user_id, type: verification.type, reason: note },
      ipAddress: getClientIp(request),
    });

    return jsonOk({ approved: false, status: "revoked" });
  } catch (error) {
    return handleApiError(error);
  }
}
