import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSubscriptionActive } from "@/lib/subscriptions";
import type { AccessState, Profile, Subscription } from "@/types";

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status = 400, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export function jsonOk<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ ok: true, data }, { status: 200, ...init });
}

export function jsonError(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ ok: false, error: message, details }, { status });
}

export function handleApiError(error: unknown) {
  if (error instanceof ApiError) {
    return jsonError(error.message, error.status, error.details);
  }
  if (error instanceof ZodError) {
    return jsonError("Some fields need attention.", 422, error.flatten());
  }
  console.error("[api] unhandled error", error);
  return jsonError("Something went wrong. Please try again.", 500);
}

export async function readJson<T>(request: Request): Promise<T> {
  try {
    return (await request.json()) as T;
  } catch {
    throw new ApiError("Invalid JSON body.", 400);
  }
}

export function getClientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") ?? "unknown";
}

export interface ApiSession {
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>;
  user: { id: string; email: string | null };
  profile: Profile;
  subscription: Subscription | null;
  access: AccessState;
}

/**
 * Authenticated API helper. Always reads the profile from the database — never
 * trusts role, subscription or onboarding flags supplied by the client.
 */
export async function getApiSession(): Promise<ApiSession> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new ApiError("The database is not configured on this deployment.", 503);

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) throw new ApiError("You need to sign in to do that.", 401);

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw new ApiError("Could not load your profile.", 500, error.message);
  if (!profile) throw new ApiError("Your profile is not ready yet.", 403);
  if (profile.status === "banned") throw new ApiError("This account is banned.", 403);
  if (profile.status === "suspended") throw new ApiError("This account is suspended.", 403);

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  const access: AccessState = {
    user: { id: user.id, email: user.email ?? null },
    profile: profile as Profile,
    subscription: (subscription as Subscription | null) ?? null,
    isSubscribed: isSubscriptionActive(subscription as Subscription | null),
    isOnboarded: Boolean(profile.onboarded_at) && profile.status === "active",
    isVerified: Boolean((profile as Profile).verified_selfie),
    isAdmin: profile.role === "admin",
    isModerator: profile.role === "admin" || profile.role === "moderator",
  };

  return {
    supabase,
    user: { id: user.id, email: user.email ?? null },
    profile: profile as Profile,
    subscription: (subscription as Subscription | null) ?? null,
    access,
  };
}

export async function requireApiSubscriber(): Promise<ApiSession> {
  const session = await getApiSession();
  if (!session.access.isOnboarded) throw new ApiError("Finish your profile first.", 403);
  if (!session.access.isSubscribed) {
    throw new ApiError("An active membership is required for this feature.", 402);
  }
  return session;
}

export async function requireApiVerified(): Promise<ApiSession> {
  const session = await requireApiSubscriber();
  if (!session.access.isVerified) {
    throw new ApiError("Selfie verification is required before you can use this feature.", 403);
  }
  return session;
}

export async function requireApiAdmin(): Promise<ApiSession> {
  const session = await getApiSession();
  if (!session.access.isAdmin) throw new ApiError("Admin access required.", 403);
  return session;
}

export async function requireApiModerator(): Promise<ApiSession> {
  const session = await getApiSession();
  if (!session.access.isModerator) throw new ApiError("Moderator access required.", 403);
  return session;
}

/** Simple per-request guard used by route handlers that accept form data. */
export function assertContentLength(request: Request, maxBytes: number) {
  const header = request.headers.get("content-length");
  if (header && Number(header) > maxBytes) {
    throw new ApiError("That file is too large.", 413);
  }
}
