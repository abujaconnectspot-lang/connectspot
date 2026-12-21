import "server-only";
import { isDatabaseConfigured } from "@/lib/server/env";
import { createCompatClient } from "@/lib/db/supabase-compat";

/**
 * Server-side data/auth client backed by managed Turso/libSQL.
 * Returns null when the database is not configured so public routes can render.
 */
export async function createSupabaseServerClient() {
  if (!isDatabaseConfigured()) return null;
  return createCompatClient();
}
