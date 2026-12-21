import "server-only";
import { isDatabaseConfigured } from "@/lib/server/env";
import { createCompatClient } from "@/lib/db/supabase-compat";

/**
 * Server-only privileged client backed by managed Turso/libSQL.
 * Authorization is enforced in application code before calling this.
 */
export function createSupabaseAdminClient() {
  if (!isDatabaseConfigured()) {
    throw new Error(
      "The managed database is not configured. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.",
    );
  }
  return createCompatClient();
}
