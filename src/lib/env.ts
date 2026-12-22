/**
 * Client-safe environment access.
 * Values must be referenced statically so Next can inline NEXT_PUBLIC_* vars.
 *
 * Database credentials are deliberately not exposed here. The browser talks
 * only to application route handlers, which use the server-only libSQL client.
 */

function resolveSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  if (configured && /^https?:\/\//i.test(configured)) {
    // Never let a localhost URL leak into production metadata/canonicals.
    const isLocal = /localhost|127\.0\.0\.1/i.test(configured);
    if (!isLocal || process.env.NODE_ENV !== "production") return configured;
  }
  return "https://abujaconnectspot.com";
}

export const publicEnv = {
  siteUrl: resolveSiteUrl(),
  turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "",
  vapidPublicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "",
  plausibleDomain: process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ?? "",
  tiktokUrl: process.env.NEXT_PUBLIC_TIKTOK_URL ?? "https://www.tiktok.com/@abuja.connect.spot",
  facebookUrl: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "",
  instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "",
  brandTagline: process.env.NEXT_PUBLIC_BRAND_TAGLINE ?? "Real people. Real conversations.",
  siteName: process.env.NEXT_PUBLIC_SITE_NAME ?? "Abuja Connect Spot",
} as const;

/** The public site is usable without credentials; member/admin routes are not. */
export function isBackendConfigured() {
  return typeof process.env.TURSO_DATABASE_URL === "string" && process.env.TURSO_DATABASE_URL.trim().length > 0;
}

export const BACKEND_SETUP_MESSAGE =
  "This part of Abuja Connect Spot needs a managed database connection. Add TURSO_DATABASE_URL, TURSO_AUTH_TOKEN and AUTH_SECRET, then redeploy.";

// Kept as aliases while callers are migrated in small, reviewable steps.
export const isSupabaseConfigured = isBackendConfigured;
export const SUPABASE_SETUP_MESSAGE = BACKEND_SETUP_MESSAGE;
