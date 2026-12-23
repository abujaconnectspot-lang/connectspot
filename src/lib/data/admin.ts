import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { signedUrlMap, STORAGE_BUCKETS, type StorageBucket } from "@/lib/storage";
import { isSupabaseAdminConfigured } from "@/lib/server/env";
import type {
  AdminMetrics,
  AdminUserSummary,
  Faq,
  Photo,
  Profile,
  PublicProfile,
  Report,
  Story,
  SuccessStory,
  VerificationRequest,
} from "@/types";

async function signPaths(
  paths: string[],
  bucket: StorageBucket = STORAGE_BUCKETS.verification,
) {
  if (!isSupabaseAdminConfigured() || paths.length === 0) return new Map<string, string>();
  try {
    return await signedUrlMap(paths, bucket);
  } catch (error) {
    console.error("[admin-data] signing failed", error);
    return new Map<string, string>();
  }
}

async function profilesById(ids: string[]) {
  if (ids.length === 0) return new Map<string, PublicProfile>();
  const admin = createSupabaseAdminClient();
  const { data } = await admin.from("public_profiles").select("*").in("id", ids);
  return new Map(((data ?? []) as PublicProfile[]).map((profile: any) => [profile.id, profile]));
}

export async function getAdminMetrics(): Promise<AdminMetrics> {
  const admin = createSupabaseAdminClient();
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const [
    members,
    verified,
    activeSubs,
    signups,
    churn,
    reports,
    verifications,
    matches,
    messages24h,
    revenue,
  ] = await Promise.all([
    admin.from("profiles").select("id", { count: "exact", head: true }).eq("status", "active").not("onboarded_at", "is", null),
    admin
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("status", "active")
      .not("onboarded_at", "is", null)
      .or("verified_selfie.eq.true,verified_id.eq.true"),
    admin
      .from("subscriptions")
      .select("id, plan_id", { count: "exact" })
      .eq("status", "active")
      .gt("current_period_end", new Date().toISOString()),
    admin.from("profiles").select("id", { count: "exact", head: true }).gte("created_at", since),
    admin
      .from("subscriptions")
      .select("id", { count: "exact", head: true })
      .in("status", ["canceled", "expired"])
      .gte("updated_at", since),
    admin.from("reports").select("id", { count: "exact", head: true }).in("status", ["open", "reviewing"]),
    admin.from("verification_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    admin.from("matches").select("id", { count: "exact", head: true }).eq("status", "active"),
    admin.from("messages").select("id", { count: "exact", head: true }).gte("created_at", since24h),
    admin
      .from("payments")
      .select("amount_kobo")
      .eq("status", "success")
      .gte("paid_at", since),
  ]);

  const { data: plans } = await admin.from("plans").select("id, amount_kobo");
  const planAmounts = new Map((plans ?? []).map((plan: any) => [plan.id as string, Number(plan.amount_kobo)]));
  const mrr = (activeSubs.data ?? []).reduce(
    (total: any, row: any) => total + (planAmounts.get(row.plan_id as string) ?? 0),
    0,
  );
  const revenue30d = (revenue.data ?? []).reduce((total: any, row: any) => total + Number(row.amount_kobo), 0);

  return {
    members: members.count ?? 0,
    verified_members: verified.count ?? 0,
    active_subscriptions: activeSubs.count ?? 0,
    mrr_kobo: mrr,
    signups_30d: signups.count ?? 0,
    churn_30d: churn.count ?? 0,
    open_reports: reports.count ?? 0,
    pending_verifications: verifications.count ?? 0,
    matches_total: matches.count ?? 0,
    messages_24h: messages24h.count ?? 0,
    revenue_30d_kobo: revenue30d,
  };
}

export async function getAdminReports(status: "open" | "reviewing" | "resolved" | "dismissed" | "all" = "all") {
  const admin = createSupabaseAdminClient();
  let query = admin.from("reports").select("*").order("created_at", { ascending: false }).limit(200);
  if (status !== "all") query = query.eq("status", status);
  const { data, error } = await query;
  if (error || !data) return [] as Report[];

  const rows = data as Report[];
  const ids = Array.from(new Set(rows.flatMap((row: any) => [row.reporter_id, row.target_user_id])));
  const profiles = await profilesById(ids);

  return rows.map((row: any) => ({
    ...row,
    reporter: profiles.get(row.reporter_id) ?? null,
    target: profiles.get(row.target_user_id) ?? null,
  }));
}

export type VerificationQueueItem = VerificationRequest & {
  profile: PublicProfile | null;
  media_url: string | null;
  profile_photo_url: string | null;
  reviewer_name: string | null;
};

async function hydrateVerificationRows(rows: VerificationRequest[]): Promise<VerificationQueueItem[]> {
  const admin = createSupabaseAdminClient();
  const userIds = Array.from(new Set(rows.map((row: any) => row.user_id).filter(Boolean)));
  const reviewerIds = Array.from(new Set(rows.map((row: any) => row.reviewed_by).filter((id): id is string => Boolean(id))));

  // Resolve current primary approved profile photo for comparison (fallback when profile_photo_path missing).
  const { data: photoRows } = userIds.length > 0
    ? await admin
        .from("photos")
        .select("user_id, path, position")
        .in("user_id", userIds)
        .eq("moderation_status", "approved")
        .order("position", { ascending: true })
    : { data: [] as any[] };
  const primaryPhotoByUser = new Map<string, string>();
  for (const row of (photoRows ?? []) as Array<{ user_id: string; path: string }>) {
    if (!primaryPhotoByUser.has(row.user_id)) primaryPhotoByUser.set(row.user_id, row.path);
  }

  const profilePhotoPaths = rows.map((row: any) => row.profile_photo_path || primaryPhotoByUser.get(row.user_id) || null);
  const [profiles, selfieUrls, profilePhotoUrls, reviewerProfiles] = await Promise.all([
    profilesById(Array.from(new Set([...userIds, ...reviewerIds]))),
    signPaths(rows.map((row: any) => row.media_path).filter((p: string) => p && !String(p).startsWith("deleted://")), STORAGE_BUCKETS.verification),
    signPaths(profilePhotoPaths.filter((p: string | null): p is string => Boolean(p)), STORAGE_BUCKETS.profilePhotos),
    profilesById(reviewerIds),
  ]);

  return rows.map((row: any) => {
    const profilePhotoPath = row.profile_photo_path || primaryPhotoByUser.get(row.user_id) || null;
    return {
      ...row,
      profile: profiles.get(row.user_id) ?? null,
      media_url: row.media_path && !String(row.media_path).startsWith("deleted://") ? (selfieUrls.get(row.media_path) ?? null) : null,
      profile_photo_url: profilePhotoPath ? (profilePhotoUrls.get(profilePhotoPath) ?? null) : null,
      reviewer_name: row.reviewed_by ? (reviewerProfiles.get(row.reviewed_by)?.display_name ?? null) : null,
    };
  });
}

export async function getPendingVerifications(): Promise<VerificationQueueItem[]> {
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("verification_requests")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: true })
    .limit(100);
  return hydrateVerificationRows((data ?? []) as VerificationRequest[]);
}

export async function getVerificationHistory(limit = 100): Promise<VerificationQueueItem[]> {
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("verification_requests")
    .select("*")
    .neq("status", "pending")
    .order("reviewed_at", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);
  return hydrateVerificationRows((data ?? []) as VerificationRequest[]);
}

export async function getPendingPhotos(): Promise<Array<Photo & { profile: PublicProfile | null }>> {
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("photos")
    .select("*")
    .eq("moderation_status", "pending")
    .order("created_at", { ascending: true })
    .limit(120);
  const rows = (data ?? []) as Photo[];
  const [profiles, urls] = await Promise.all([
    profilesById(Array.from(new Set(rows.map((row: any) => row.user_id)))),
    signPaths(rows.map((row: any) => row.path), STORAGE_BUCKETS.profilePhotos),
  ]);
  return rows.map((row: any) => ({
    ...row,
    url: urls.get(row.path) ?? null,
    profile: profiles.get(row.user_id) ?? null,
  }));
}

export async function getAdminUsers(query = "", status = "all"): Promise<AdminUserSummary[]> {
  const admin = createSupabaseAdminClient();
  let request = admin
    .from("profiles")
    .select("id, display_name, area, status, role, verified_selfie, onboarded_at, created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (status !== "all") request = request.eq("status", status);
  if (query.trim()) request = request.ilike("display_name", `%${query.trim()}%`);
  const { data } = await request;
  const rows = (data ?? []) as Array<Profile & { created_at: string }>;

  const { data: users } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
  const emailById = new Map((users?.users ?? []).map((user: any) => [user.id, user.email ?? null]));
  const signInById = new Map(
    (users?.users ?? []).map((user: any) => [user.id, user.last_sign_in_at ?? null]),
  );

  const { data: subscriptions } = await admin
    .from("subscriptions")
    .select("user_id, status")
    .in("user_id", rows.map((row: any) => row.id));
  const subscriptionById = new Map(
    (subscriptions ?? []).map((row: any) => [row.user_id as string, row.status as AdminUserSummary["subscription_status"]]),
  );

  return rows.map((row: any) => ({
    id: row.id,
    email: (emailById.get(row.id) as string | null | undefined) ?? null,
    display_name: row.display_name,
    area: row.area,
    status: row.status,
    role: row.role,
    verified_selfie: row.verified_selfie,
    onboarded_at: row.onboarded_at,
    created_at: row.created_at,
    last_sign_in_at: (signInById.get(row.id) as string | null | undefined) ?? null,
    subscription_status: (subscriptionById.get(row.id) as AdminUserSummary["subscription_status"] | undefined) ?? null,
  }));
}

export interface AuditRow {
  id: number;
  actor_id: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  actor_name?: string | null;
}

export async function getAuditLog(): Promise<AuditRow[]> {
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("audit_log")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);
  const rows = (data ?? []) as AuditRow[];
  const profiles = await profilesById(
    Array.from(new Set(rows.map((row: any) => row.actor_id).filter((id): id is string => Boolean(id)))),
  );
  return rows.map((row: any) => ({
    ...row,
    actor_name: row.actor_id ? profiles.get(row.actor_id)?.display_name ?? null : "System",
  }));
}

export async function getAdminStories(): Promise<Story[]> {
  const admin = createSupabaseAdminClient();
  const { data } = await admin.from("stories").select("*").order("created_at", { ascending: false });
  return (data as Story[]) ?? [];
}

export async function getAdminSuccessStories(): Promise<SuccessStory[]> {
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("success_stories")
    .select("*")
    .order("created_at", { ascending: false });
  return (data as SuccessStory[]) ?? [];
}

export async function getAdminFaqs(): Promise<Faq[]> {
  const admin = createSupabaseAdminClient();
  const { data } = await admin.from("faqs").select("*").order("position", { ascending: true });
  return (data as Faq[]) ?? [];
}
