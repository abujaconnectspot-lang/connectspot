import { cache } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { isSubscriptionActive } from "@/lib/subscriptions";
import type { AccessState, Profile, Subscription } from "@/types";

export type AuthUser = { id: string; email?: string | null };

export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return null;
  return { id: user.id, email: user.email ?? null };
});

export const getCurrentProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  return (data as Profile | null) ?? null;
});

export const getAccessState = cache(async (): Promise<AccessState> => {
  if (!isSupabaseConfigured()) {
    return {
      user: null,
      profile: null,
      subscription: null,
      isSubscribed: false,
      isOnboarded: false,
      isVerified: false,
      isAdmin: false,
      isModerator: false,
    };
  }

  const [user, profile] = await Promise.all([getCurrentUser(), getCurrentProfile()]);

  let subscription: Subscription | null = null;
  if (user) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      subscription = (data as Subscription | null) ?? null;
    }
  }

  return {
    user,
    profile,
    subscription,
    isSubscribed: isSubscriptionActive(subscription),
    isOnboarded: Boolean(profile?.onboarded_at) && profile?.status === "active",
    isVerified: Boolean(profile?.verified_selfie),
    isAdmin: profile?.role === "admin",
    isModerator: profile?.role === "admin" || profile?.role === "moderator",
  };
});

export async function requireUser(nextPath = "/app/discover"): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return user;
}

export async function requireAccess(): Promise<AccessState> {
  const state = await getAccessState();
  if (!state.user) {
    redirect("/login?next=%2Fapp%2Fdiscover");
  }
  if (!state.profile || state.profile.status === "banned") {
    redirect("/login?error=account");
  }
  if (state.profile.status === "suspended") {
    redirect("/suspended");
  }
  return state;
}

export async function requireOnboarded(): Promise<AccessState> {
  const state = await requireAccess();
  if (!state.isOnboarded) {
    redirect("/app/onboarding");
  }
  return state;
}

export async function requireSubscriber(nextPath = "/app/discover"): Promise<AccessState> {
  const state = await requireOnboarded();
  if (!state.isSubscribed) {
    redirect(`/app/billing?reason=subscription&next=${encodeURIComponent(nextPath)}`);
  }
  return state;
}

export async function requireVerified(nextPath = "/app/discover"): Promise<AccessState> {
  const state = await requireSubscriber(nextPath);
  if (!state.isVerified) {
    redirect(`/app/verification?reason=required&next=${encodeURIComponent(nextPath)}`);
  }
  return state;
}

export async function requireAdmin(): Promise<AccessState> {
  const state = await getAccessState();
  if (!state.user) redirect("/login?next=%2Fadmin");
  if (!state.isAdmin) redirect("/app/discover");
  return state;
}

export async function requireModerator(): Promise<AccessState> {
  const state = await getAccessState();
  if (!state.user) redirect("/login?next=%2Fadmin");
  if (!state.isModerator) redirect("/app/discover");
  return state;
}
