import { cache } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";

export interface Announcement {
  enabled: boolean;
  message: string;
  href?: string;
  linkLabel?: string;
}

export interface FeatureFlags {
  multiMonthPlans: boolean;
  videoDates: boolean;
  incognito: boolean;
  stories: boolean;
  pushNotifications: boolean;
}

export interface SiteSettings {
  announcement: Announcement;
  features: FeatureFlags;
  pricingNote: string | null;
}

export const DEFAULT_SETTINGS: SiteSettings = {
  announcement: { enabled: false, message: "" },
  features: {
    multiMonthPlans: false,
    videoDates: true,
    incognito: false,
    stories: true,
    pushNotifications: true,
  },
  pricingNote: null,
};

function asBoolean(value: unknown, fallback: boolean) {
  return typeof value === "boolean" ? value : fallback;
}

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  if (!isSupabaseConfigured()) return DEFAULT_SETTINGS;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return DEFAULT_SETTINGS;

  const { data, error } = await supabase.from("app_settings").select("key, value");
  if (error || !data) return DEFAULT_SETTINGS;

  const settings: SiteSettings = structuredClone(DEFAULT_SETTINGS);

  for (const row of data as Array<{ key: string; value: Record<string, unknown> | null }>) {
    if (!row.value) continue;
    if (row.key === "announcement") {
      settings.announcement = {
        enabled: asBoolean(row.value.enabled, false),
        message: typeof row.value.message === "string" ? row.value.message : "",
        href: typeof row.value.href === "string" ? row.value.href : undefined,
        linkLabel: typeof row.value.linkLabel === "string" ? row.value.linkLabel : undefined,
      };
    }
    if (row.key === "feature_flags") {
      settings.features = {
        multiMonthPlans: asBoolean(row.value.multiMonthPlans, false),
        videoDates: asBoolean(row.value.videoDates, true),
        incognito: asBoolean(row.value.incognito, false),
        stories: asBoolean(row.value.stories, true),
        pushNotifications: asBoolean(row.value.pushNotifications, true),
      };
    }
    if (row.key === "pricing_note") {
      settings.pricingNote =
        typeof row.value.text === "string" && row.value.text.trim() ? row.value.text : null;
    }
  }

  return settings;
});
