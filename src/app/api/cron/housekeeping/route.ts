import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { serverEnv } from "@/lib/server/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { ACCOUNT_HARD_DELETE_DAYS } from "@/lib/constants";

export const dynamic = "force-dynamic";

function authorised(request: Request) {
  if (!serverEnv.cronSecret) return false;
  const header = request.headers.get("authorization") ?? "";
  const token = header.replace(/^Bearer\s+/i, "");
  const a = Buffer.from(token);
  const b = Buffer.from(serverEnv.cronSecret);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/** Scheduled housekeeping: expire lapsed memberships and hard-delete accounts. */
export async function GET(request: Request) {
  if (!authorised(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }

  try {
    const admin = createSupabaseAdminClient();
    const { data: expired, error } = await admin.rpc("expire_lapsed_subscriptions");
    if (error) throw new Error(error.message);

    const cutoff = new Date(Date.now() - ACCOUNT_HARD_DELETE_DAYS * 24 * 60 * 60 * 1000).toISOString();
    const { data: pendingDeletion } = await admin
      .from("profiles")
      .select("id")
      .eq("status", "deleted")
      .not("deleted_at", "is", null)
      .lt("deleted_at", cutoff)
      .limit(50);

    let hardDeleted = 0;
    for (const row of pendingDeletion ?? []) {
      const userId = row.id as string;
      // Privacy cleanup: remove any leftover private media objects for the account before hard delete.
      await admin.from("media_objects").delete().eq("owner_id", userId);
      const { error: deleteError } = await admin.auth.admin.deleteUser(userId);
      if (deleteError) {
        console.error("[cron] hard delete failed", userId, deleteError.message);
      } else {
        hardDeleted += 1;
      }
    }

    // Selfie verification retention policy:
    // - Keep pending verification selfies until reviewed.
    // - Keep resolved verification selfies for 30 days after review for safety/audit disputes.
    // - After 30 days, delete the private media object and null the media_path reference.
    const verificationRetentionCutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const { data: expiredVerifications } = await admin
      .from("verification_requests")
      .select("id, media_path")
      .in("status", ["approved", "rejected", "revoked"])
      .not("media_path", "is", null)
      .not("reviewed_at", "is", null)
      .lt("reviewed_at", verificationRetentionCutoff)
      .limit(200);

    let verificationMediaDeleted = 0;
    for (const row of expiredVerifications ?? []) {
      const mediaPath = row.media_path as string | null;
      const requestId = row.id as string;
      if (!mediaPath) continue;
      await admin.from("media_objects").delete().eq("path", mediaPath).eq("bucket", "verification");
      const { error: clearError } = await admin
        .from("verification_requests")
        .update({ media_path: `deleted://${requestId}` })
        .eq("id", requestId);
      if (!clearError) verificationMediaDeleted += 1;
    }

    await admin.from("audit_log").insert({
      actor_id: null,
      action: "cron.housekeeping",
      target_type: "system",
      metadata: {
        expired_subscriptions: expired ?? 0,
        hard_deleted_accounts: hardDeleted,
        verification_media_deleted: verificationMediaDeleted,
      },
    });

    return NextResponse.json({
      ok: true,
      data: {
        expired_subscriptions: expired ?? 0,
        hard_deleted_accounts: hardDeleted,
        verification_media_deleted: verificationMediaDeleted,
      },
    });
  } catch (error) {
    console.error("[cron] housekeeping failed", error);
    return NextResponse.json({ ok: false, error: "Housekeeping failed." }, { status: 500 });
  }
}

export const POST = GET;
