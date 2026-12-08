import { cache } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import type { PlatformStats } from "@/types";

/**
 * Real, database-derived platform counts. Returns null when Supabase is not
 * configured or the query fails — the UI must never substitute fake numbers.
 */
export const getPlatformStats = cache(async (): Promise<PlatformStats | null> => {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase.rpc("platform_stats");
  if (error || !data) {
    console.error("[stats] failed to load platform stats", error?.message);
    return null;
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return null;

  const activeMembers = Number(row.active_members ?? 0);
  if (!Number.isFinite(activeMembers)) return null;

  return {
    active_members: activeMembers,
    verified_members: Number(row.verified_members ?? 0),
    matches_total: Number(row.matches_total ?? 0),
  };
});
