/**
 * Client-safe environment access.
 * Values must be referenced statically so Next can inline NEXT_PUBLIC_* vars.
 */

export const publicEnv = {
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://abujaconnectspot.com").replace(/\/$/, ""),
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "",
  vapidPublicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "",
  plausibleDomain: process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ?? "",
  tiktokUrl: process.env.NEXT_PUBLIC_TIKTOK_URL ?? "https://www.tiktok.com/@abuja.connect.spot",
  facebookUrl: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "",
  instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "",
  brandTagline: process.env.NEXT_PUBLIC_BRAND_TAGLINE ?? "Real people. Real conversations.",
  siteName: process.env.NEXT_PUBLIC_SITE_NAME ?? "Abuja Connect Spot",
} as const;

export function isSupabaseConfigured() {
  return Boolean(publicEnv.supabaseUrl && publicEnv.supabaseAnonKey);
}

export const SUPABASE_SETUP_MESSAGE =
  "This part of Abuja Connect Spot needs Supabase credentials. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local, then restart the app.";
