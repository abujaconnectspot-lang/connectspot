import "server-only";
import { cache } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseAdminConfigured } from "@/lib/server/env";
import { signedUrlMap, STORAGE_BUCKETS } from "@/lib/storage";
import { distanceBand } from "@/lib/utils";
import { matchesLocationFilter } from "@/lib/locations";
import type {
  ChatMessage,
  DiscoverCandidate,
  DiscoverFilters,
  MatchSummary,
  Notification,
  Payment,
  Preferences,
  Profile,
  PublicProfile,
  Report,
  SavedProfile,
  VideoSession,
  VerificationRequest,
} from "@/types";

/**
 * Signed URLs require the service role. When only the anon key is configured we
 * degrade gracefully to placeholders instead of throwing, so the member area
 * still loads in a partially-configured deployment.
 */
async function safeSignedUrls(paths: Array<string | null | undefined>) {
  if (!isSupabaseAdminConfigured()) return new Map<string, string>();
  try {
    return await signedUrlMap(paths, STORAGE_BUCKETS.profilePhotos);
  } catch (error) {
    console.error("[app-data] signing photos failed", error);
    return new Map<string, string>();
  }
}

type RawPhoto = { user_id: string; path: string; position: number };

async function photosByUser(userIds: string[]) {
  if (userIds.length === 0) return new Map<string, string[]>();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return new Map<string, string[]>();

  const { data, error } = await supabase
    .from("photos")
    .select("user_id, path, position")
    .in("user_id", userIds)
    .eq("moderation_status", "approved")
    .order("position", { ascending: true });

  if (error || !data) return new Map<string, string[]>();

  const rows = data as RawPhoto[];
  const urls = await safeSignedUrls(rows.map((row: any) => row.path));
  const grouped = new Map<string, string[]>();
  for (const row of rows) {
    const url = urls.get(row.path);
    if (!url) continue;
    const list = grouped.get(row.user_id) ?? [];
    list.push(url);
    grouped.set(row.user_id, list);
  }
  return grouped;
}

export const getMyPhotos = cache(async (userId: string) => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("photos")
    .select("*")
    .eq("user_id", userId)
    .order("position", { ascending: true });
  if (error || !data) return [];

  const urls = await safeSignedUrls(data.map((row: any) => row.path as string));
  return data.map((row: any) => ({
    ...row,
    url: urls.get(row.path as string) ?? null,
  }));
});

export const getMyPreferences = cache(async (userId: string): Promise<Preferences | null> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("preferences")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  return (data as Preferences | null) ?? null;
});

function toCandidate(
  row: Record<string, unknown>,
  photoUrls: string[],
): DiscoverCandidate {
  const km = row.distance_km === null || row.distance_km === undefined ? null : Number(row.distance_km);
  return {
    id: row.id as string,
    display_name: (row.display_name as string | null) ?? null,
    age: row.age === null ? null : Number(row.age),
    gender: (row.gender as PublicProfile["gender"]) ?? null,
    bio: (row.bio as string | null) ?? null,
    area: (row.area as string | null) ?? null,
    country: (row.country as string | null) ?? null,
    state: (row.state as string | null) ?? null,
    city: (row.city as string | null) ?? null,
    neighbourhood: (row.neighbourhood as string | null) ?? null,
    intent: (row.intent as PublicProfile["intent"]) ?? null,
    religion: (row.religion as string | null) ?? null,
    education: (row.education as string | null) ?? null,
    occupation: (row.occupation as string | null) ?? null,
    interests: (row.interests as string[] | null) ?? [],
    verified_selfie: Boolean(row.verified_selfie),
    verified_id: Boolean(row.verified_id),
    verified_phone: Boolean(row.verified_phone),
    last_active_at: (row.last_active_at as string | null) ?? null,
    show_online: Boolean(row.show_online),
    created_at: (row.created_at as string | undefined) ?? undefined,
    primary_photo_url: photoUrls[0] ?? null,
    photo_urls: photoUrls,
    distance_km: Number.isFinite(km) ? km : null,
    distance_band: distanceBand(Number.isFinite(km) ? km : null),
    shared_interests: (row.shared_interests as string[] | null) ?? [],
    match_score: row.match_score === null ? undefined : Number(row.match_score),
    liked_you: Boolean(row.liked_you),
    is_saved: Boolean(row.is_saved),
  };
}

export async function getDiscoverCandidates(
  filters: DiscoverFilters = {},
  limit = 30,
  offset = 0,
): Promise<DiscoverCandidate[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase.rpc("discover_candidates", {
    p_age_min: filters.ageMin ?? 18,
    p_age_max: filters.ageMax ?? 99,
    p_areas: filters.areas && filters.areas.length > 0 ? filters.areas : null,
    p_intents: filters.intents && filters.intents.length > 0 ? filters.intents : null,
    p_religions: filters.religions && filters.religions.length > 0 ? filters.religions : null,
    p_education: filters.education && filters.education.length > 0 ? filters.education : null,
    p_verified_only: filters.verifiedOnly ?? false,
    p_online_now: filters.onlineNow ?? false,
    p_distance_km: filters.distanceKm ?? null,
    p_query: filters.query?.trim() || null,
    p_lat: null,
    p_lng: null,
    p_limit: limit,
    p_offset: offset,
  });

  if (error) {
    console.error("[app-data] discover_candidates failed", error.message);
    return [];
  }
  if (!data || data.length === 0) return [];

  const rows = data as Array<Record<string, unknown>>;
  const filtered = rows.filter((row: any) =>
    matchesLocationFilter(
      {
        area: row.area as string | null,
        country: row.country as string | null,
        state: row.state as string | null,
        city: row.city as string | null,
        neighbourhood: row.neighbourhood as string | null,
      },
      {
        country: filters.country,
        state: filters.state,
        city: filters.city,
        neighbourhood: filters.neighbourhood,
      },
    ),
  );
  const photos = await photosByUser(filtered.map((row: any) => row.id as string));

  return filtered.map((row: any) => toCandidate(row, photos.get(row.id as string) ?? []));
}

export async function getPublicProfile(userId: string): Promise<PublicProfile | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("public_profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (!data) return null;
  const photos = await photosByUser([userId]);
  const urls = photos.get(userId) ?? [];
  return {
    ...(data as PublicProfile),
    primary_photo_url: urls[0] ?? null,
    photo_urls: urls,
  };
}

export async function getMatches(): Promise<MatchSummary[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: matches, error } = await supabase
    .from("matches")
    .select("*")
    .or(`user_a.eq.${user.id},user_b.eq.${user.id}`)
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (error || !matches || matches.length === 0) return [];

  const matchIds = matches.map((match: any) => match.id as string);
  const otherIds = matches.map((match: any) =>
    match.user_a === user.id ? (match.user_b as string) : (match.user_a as string),
  );

  const [{ data: profiles }, { data: messages }, photos] = await Promise.all([
    supabase.from("public_profiles").select("*").in("id", otherIds),
    supabase
      .from("messages")
      .select("id, match_id, sender_id, body, image_path, created_at, read_at")
      .in("match_id", matchIds)
      .order("created_at", { ascending: false })
      .limit(1000),
    photosByUser(otherIds),
  ]);

  const profileMap = new Map<string, PublicProfile>();
  for (const profile of profiles ?? []) {
    const id = (profile as PublicProfile).id;
    const urls = photos.get(id) ?? [];
    profileMap.set(id, {
      ...(profile as PublicProfile),
      primary_photo_url: urls[0] ?? null,
      photo_urls: urls,
    });
  }

  const lastByMatch = new Map<string, ChatMessage>();
  const unreadByMatch = new Map<string, number>();
  for (const message of (messages ?? []) as ChatMessage[]) {
    if (!lastByMatch.has(message.match_id)) lastByMatch.set(message.match_id, message);
    if (message.sender_id !== user.id && !message.read_at) {
      unreadByMatch.set(message.match_id, (unreadByMatch.get(message.match_id) ?? 0) + 1);
    }
  }

  return matches
    .map((match: any) => {
      const otherId = match.user_a === user.id ? (match.user_b as string) : (match.user_a as string);
      const profile = profileMap.get(otherId);
      if (!profile) return null;
      const last = lastByMatch.get(match.id as string) ?? null;
      return {
        id: match.id as string,
        created_at: match.created_at as string,
        other_user: profile,
        last_message: last
          ? last.body ?? (last.image_path ? "Photo" : null)
          : null,
        last_message_at: last?.created_at ?? null,
        last_sender_id: last?.sender_id ?? null,
        unread_count: unreadByMatch.get(match.id as string) ?? 0,
      } satisfies MatchSummary;
    })
    .filter((item: any): item is MatchSummary => item !== null);
}

export interface MatchDetail {
  id: string;
  created_at: string;
  other_user: PublicProfile;
  messages: ChatMessage[];
  video_sessions: VideoSession[];
}

export async function getMatchDetail(matchId: string): Promise<MatchDetail | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: match } = await supabase
    .from("matches")
    .select("*")
    .eq("id", matchId)
    .maybeSingle();
  if (!match) return null;
  if (match.user_a !== user.id && match.user_b !== user.id) return null;

  const otherId = match.user_a === user.id ? match.user_b : match.user_a;

  const [{ data: profile }, { data: messages }, { data: sessions }, photos] = await Promise.all([
    supabase.from("public_profiles").select("*").eq("id", otherId).maybeSingle(),
    supabase
      .from("messages")
      .select("*")
      .eq("match_id", matchId)
      .order("created_at", { ascending: true })
      .limit(300),
    supabase
      .from("video_sessions")
      .select("*")
      .eq("match_id", matchId)
      .order("created_at", { ascending: false })
      .limit(10),
    photosByUser([otherId]),
  ]);

  if (!profile) return null;
  const urls = photos.get(otherId) ?? [];

  return {
    id: match.id,
    created_at: match.created_at,
    other_user: {
      ...(profile as PublicProfile),
      primary_photo_url: urls[0] ?? null,
      photo_urls: urls,
    },
    messages: (messages ?? []) as ChatMessage[],
    video_sessions: (sessions ?? []) as VideoSession[],
  };
}

export async function getLikesReceived(): Promise<DiscoverCandidate[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: likes } = await supabase
    .from("likes")
    .select("liker_id, type, created_at")
    .eq("likee_id", user.id)
    .order("created_at", { ascending: false })
    .limit(100);

  if (!likes || likes.length === 0) return [];
  const ids = likes.map((like: any) => like.liker_id as string);

  const [{ data: profiles }, photos] = await Promise.all([
    supabase.from("public_profiles").select("*").in("id", ids),
    photosByUser(ids),
  ]);

  const order = new Map(ids.map((id: any, index: any) => [id, index]));
  return (profiles ?? [])
    .map((profile: any) => {
      const id = (profile as PublicProfile).id;
      const urls = photos.get(id) ?? [];
      return {
        ...(profile as PublicProfile),
        primary_photo_url: urls[0] ?? null,
        photo_urls: urls,
      } as DiscoverCandidate;
    })
    .sort((a: any, b: any) => Number(order.get(a.id) ?? 0) - Number(order.get(b.id) ?? 0));
}

export async function getLikesSent(): Promise<DiscoverCandidate[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: likes } = await supabase
    .from("likes")
    .select("likee_id, type, created_at")
    .eq("liker_id", user.id)
    .order("created_at", { ascending: false })
    .limit(100);

  if (!likes || likes.length === 0) return [];
  const ids = likes.map((like: any) => like.likee_id as string);

  const [{ data: profiles }, photos] = await Promise.all([
    supabase.from("public_profiles").select("*").in("id", ids),
    photosByUser(ids),
  ]);

  return (profiles ?? []).map((profile: any) => {
    const id = (profile as PublicProfile).id;
    const urls = photos.get(id) ?? [];
    return {
      ...(profile as PublicProfile),
      primary_photo_url: urls[0] ?? null,
      photo_urls: urls,
    } as DiscoverCandidate;
  });
}

export async function getNotifications(limit = 50): Promise<Notification[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data as Notification[]) ?? [];
}

export async function getNavBadges(): Promise<{ notifications: number; messages: number }> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { notifications: 0, messages: 0 };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { notifications: 0, messages: 0 };

  const { count: notifications } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .is("read_at", null);

  const { data: matches } = await supabase
    .from("matches")
    .select("id")
    .or(`user_a.eq.${user.id},user_b.eq.${user.id}`)
    .eq("status", "active");

  let messages = 0;
  if (matches && matches.length > 0) {
    const { count } = await supabase
      .from("messages")
      .select("id", { count: "exact", head: true })
      .in("match_id", matches.map((match: any) => match.id as string))
      .neq("sender_id", user.id)
      .is("read_at", null);
    messages = count ?? 0;
  }

  return { notifications: notifications ?? 0, messages };
}

export async function getVerificationState(): Promise<{
  selfie: VerificationRequest | null;
  id: VerificationRequest | null;
  history: VerificationRequest[];
}> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { selfie: null, id: null, history: [] };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { selfie: null, id: null, history: [] };

  const { data } = await supabase
    .from("verification_requests")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const history = (data as VerificationRequest[]) ?? [];
  return {
    selfie: history.find((item: any) => item.type === "selfie") ?? null,
    id: history.find((item: any) => item.type === "id") ?? null,
    history,
  };
}

export async function getBlockedIds(): Promise<string[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];
  const { data } = await supabase.from("blocks").select("blocked_id").eq("blocker_id", user.id);
  return (data ?? []).map((row: any) => row.blocked_id as string);
}

export async function getBlockedProfiles(): Promise<PublicProfile[]> {
  const ids = await getBlockedIds();
  if (ids.length === 0) return [];
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data } = await supabase.from("public_profiles").select("*").in("id", ids);
  return (data as PublicProfile[]) ?? [];
}

export async function getSavedProfiles(userId: string): Promise<SavedProfile[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("saved_profiles")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return (data as SavedProfile[]) ?? [];
}

export async function getPaymentHistory(): Promise<Payment[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];
  const { data } = await supabase
    .from("payments")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(24);
  return ((data as Payment[]) ?? []).map((payment) => ({ ...payment, raw: undefined }));
}

export async function getVideoSessions(): Promise<Array<VideoSession & { other_user: PublicProfile | null }>> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: sessions } = await supabase
    .from("video_sessions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(30);
  if (!sessions || sessions.length === 0) return [];

  const matchIds = Array.from(new Set(sessions.map((session: any) => session.match_id as string)));
  const { data: matches } = await supabase
    .from("matches")
    .select("*")
    .in("id", matchIds);

  const otherByMatch = new Map<string, string>();
  for (const match of matches ?? []) {
    otherByMatch.set(
      match.id as string,
      match.user_a === user.id ? (match.user_b as string) : (match.user_a as string),
    );
  }
  const otherIds = Array.from(new Set(Array.from(otherByMatch.values())));
  const [{ data: profiles }, photos] = await Promise.all([
    otherIds.length > 0
      ? supabase.from("public_profiles").select("*").in("id", otherIds)
      : Promise.resolve({ data: [] }),
    photosByUser(otherIds),
  ]);
  const profileMap = new Map<string, PublicProfile>();
  for (const profile of (profiles ?? []) as PublicProfile[]) {
    const urls = photos.get(profile.id) ?? [];
    profileMap.set(profile.id, { ...profile, primary_photo_url: urls[0] ?? null, photo_urls: urls });
  }

  return (sessions as VideoSession[]).map((session: any) => ({
    ...session,
    other_user: profileMap.get(otherByMatch.get(session.match_id) ?? "") ?? null,
  }));
}

export async function getProfileSummary(userId: string): Promise<Profile | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  return (data as Profile | null) ?? null;
}

export interface ProfileRelationship {
  liked: boolean;
  saved: boolean;
  blocked: boolean;
  matched_match_id: string | null;
}

/** Relationship flags for a single profile page. Never exposes other members' data. */
export async function getProfileRelationship(targetId: string): Promise<ProfileRelationship> {
  const empty: ProfileRelationship = { liked: false, saved: false, blocked: false, matched_match_id: null };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return empty;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return empty;

  const [like, saved, block, match] = await Promise.all([
    supabase
      .from("likes")
      .select("liker_id")
      .eq("liker_id", user.id)
      .eq("likee_id", targetId)
      .maybeSingle(),
    supabase
      .from("saved_profiles")
      .select("id")
      .eq("user_id", user.id)
      .eq("target_user_id", targetId)
      .maybeSingle(),
    supabase
      .from("blocks")
      .select("blocker_id")
      .eq("blocker_id", user.id)
      .eq("blocked_id", targetId)
      .maybeSingle(),
    supabase
      .from("matches")
      .select("id")
      .eq("status", "active")
      .or(
        `and(user_a.eq.${user.id},user_b.eq.${targetId}),and(user_a.eq.${targetId},user_b.eq.${user.id})`,
      )
      .maybeSingle(),
  ]);

  return {
    liked: Boolean(like.data),
    saved: Boolean(saved.data),
    blocked: Boolean(block.data),
    matched_match_id: (match.data?.id as string | undefined) ?? null,
  };
}

export async function getMyReports(limit = 20): Promise<Report[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];
  const { data } = await supabase
    .from("reports")
    .select("*")
    .eq("reporter_id", user.id)
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data as Report[]) ?? [];
}
