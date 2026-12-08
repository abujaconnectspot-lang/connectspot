import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * Best-effort audit trail. Admin actions must never fail just because the
 * audit insert failed, but the failure is logged so it can be investigated.
 */
export async function logAudit({
  actorId,
  action,
  targetType,
  targetId,
  metadata,
  ipAddress,
}: {
  actorId: string | null;
  action: string;
  targetType?: string | null;
  targetId?: string | null;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
}) {
  try {
    const admin = createSupabaseAdminClient();
    await admin.from("audit_log").insert({
      actor_id: actorId,
      action,
      target_type: targetType ?? null,
      target_id: targetId ?? null,
      metadata: metadata ?? {},
      ip_address: ipAddress && ipAddress !== "unknown" ? ipAddress : null,
    });
  } catch (error) {
    console.error("[audit] failed to record action", { action, error });
  }
}
