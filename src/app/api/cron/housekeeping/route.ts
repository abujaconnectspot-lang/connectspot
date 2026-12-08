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
      const { error: deleteError } = await admin.auth.admin.deleteUser(row.id as string);
      if (deleteError) {
        console.error("[cron] hard delete failed", row.id, deleteError.message);
      } else {
        hardDeleted += 1;
      }
    }

    await admin.from("audit_log").insert({
      actor_id: null,
      action: "cron.housekeeping",
      target_type: "system",
      metadata: { expired_subscriptions: expired ?? 0, hard_deleted_accounts: hardDeleted },
    });

    return NextResponse.json({
      ok: true,
      data: { expired_subscriptions: expired ?? 0, hard_deleted_accounts: hardDeleted },
    });
  } catch (error) {
    console.error("[cron] housekeeping failed", error);
    return NextResponse.json({ ok: false, error: "Housekeeping failed." }, { status: 500 });
  }
}

export const POST = GET;
