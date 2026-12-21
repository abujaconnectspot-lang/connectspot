import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseAdminConfigured, serverEnv } from "@/lib/server/env";

let adminClient: SupabaseClient | null = null;

/**
 * Service-role client. SERVER ONLY — it bypasses Row Level Security.
 * Use it for webhooks, moderation, signed URLs and admin operations that have
 * already been authorised by an explicit role check.
 */
export function createSupabaseAdminClient(): SupabaseClient {
  if (!isSupabaseAdminConfigured()) {
    throw new Error(
      "Supabase service role is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    );
  }
  if (!adminClient) {
    adminClient = createClient(serverEnv.supabaseUrl, serverEnv.supabaseServiceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
      global: { headers: { "X-Client-Info": "abuja-connect-spot-server" } },
    });
  }
  return adminClient;
}
