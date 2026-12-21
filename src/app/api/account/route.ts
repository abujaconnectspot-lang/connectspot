import { NextResponse } from "next/server";
import { getApiSession, handleApiError, ApiError } from "@/lib/api";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/** NDPA data portability: a member can download a machine-readable copy. */
export async function GET() {
  try {
    const session = await getApiSession();
    const admin = createSupabaseAdminClient();

    const [profile, photos, preferences, subscriptions, payments, matches, messages, notifications, consents] =
      await Promise.all([
        admin.from("profiles").select("*").eq("id", session.user.id).maybeSingle(),
        admin.from("photos").select("id, position, moderation_status, created_at").eq("user_id", session.user.id),
        admin.from("preferences").select("*").eq("user_id", session.user.id).maybeSingle(),
        admin.from("subscriptions").select("*").eq("user_id", session.user.id),
        admin.from("payments").select("*").eq("user_id", session.user.id),
        admin
          .from("matches")
          .select("id, user_a, user_b, status, created_at")
          .or(`user_a.eq.${session.user.id},user_b.eq.${session.user.id}`),
        admin
          .from("messages")
          .select("id, match_id, body, image_path, created_at, read_at")
          .eq("sender_id", session.user.id),
        admin.from("notifications").select("id, type, payload, read_at, created_at").eq("user_id", session.user.id),
        admin.from("consents").select("kind, version, accepted, created_at").eq("user_id", session.user.id),
      ]);

    const payload = {
      exported_at: new Date().toISOString(),
      account: {
        id: session.user.id,
        email: session.user.email,
      },
      profile: profile.data ?? null,
      preferences: preferences.data ?? null,
      photos: photos.data ?? [],
      subscriptions: subscriptions.data ?? [],
      payments: (payments.data ?? []).map((row: any) => ({ ...row, raw: undefined })),
      matches: matches.data ?? [],
      messages_sent: messages.data ?? [],
      notifications: notifications.data ?? [],
      consents: consents.data ?? [],
      note:
        "Photo files and verification media are stored privately. Contact support to request the original files as part of your data export.",
    };

    const filename = `abuja-connect-spot-export-${new Date().toISOString().slice(0, 10)}.json`;
    return new NextResponse(JSON.stringify(payload, null, 2), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await getApiSession();
    const body = (await request.json().catch(() => ({}))) as { confirm?: string };
    if (body.confirm !== "DELETE") {
      throw new ApiError('Type DELETE to confirm account deletion.', 422);
    }

    const admin = createSupabaseAdminClient();
    const now = new Date().toISOString();
    const { error } = await admin
      .from("profiles")
      .update({
        status: "deleted",
        deleted_at: now,
        incognito: true,
        show_online: false,
        bio: null,
        phone: null,
      })
      .eq("id", session.user.id);
    if (error) throw new ApiError("Could not schedule account deletion.", 500, error.message);

    await admin.from("push_subscriptions").delete().eq("user_id", session.user.id);
    await admin.from("audit_log").insert({
      actor_id: session.user.id,
      action: "account.deletion_requested",
      target_type: "profile",
      target_id: session.user.id,
      metadata: { hard_delete_after_days: 30 },
    });

    await session.supabase.auth.signOut();
    return NextResponse.json({ ok: true, data: { deleted: true, hard_delete_after_days: 30 } });
  } catch (error) {
    return handleApiError(error);
  }
}
