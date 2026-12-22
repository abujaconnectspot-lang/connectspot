/**
 * Server-only environment access. Do not import this file from client components.
 */

function value(name: string, fallback = "") {
  return process.env[name]?.trim() || fallback;
}

function resolveSiteUrl() {
  const configured = value("NEXT_PUBLIC_SITE_URL", "https://abujaconnectspot.com").replace(/\/$/, "");
  const isLocal = /localhost|127\.0\.0\.1/i.test(configured);
  if (isLocal && process.env.NODE_ENV === "production") return "https://abujaconnectspot.com";
  return configured;
}

export const serverEnv = {
  tursoDatabaseUrl: value("TURSO_DATABASE_URL"),
  tursoAuthToken: value("TURSO_AUTH_TOKEN"),
  authSecret: value("AUTH_SECRET"),
  siteUrl: resolveSiteUrl(),
  paystackPublicKey: value("PAYSTACK_PUBLIC_KEY"),
  paystackSecretKey: value("PAYSTACK_SECRET_KEY"),
  paystackPlanMonthly: value("PAYSTACK_PLAN_CODE_MONTHLY"),
  paystackPlanQuarterly: value("PAYSTACK_PLAN_CODE_QUARTERLY"),
  paystackPlanSemiannual: value("PAYSTACK_PLAN_CODE_SEMIANNUAL"),
  videoProvider: value("VIDEO_PROVIDER", "mock"),
  videoApiKey: value("VIDEO_PROVIDER_API_KEY"),
  videoDomain: value("VIDEO_PROVIDER_DOMAIN"),
  resendApiKey: value("RESEND_API_KEY"),
  emailFrom: value("EMAIL_FROM", "Abuja Connect Spot <hello@abujaconnectspot.com>"),
  supportEmail: value("SUPPORT_EMAIL", "support@abujaconnectspot.com"),
  moderationProvider: value("MODERATION_PROVIDER", "none"),
  moderationApiKey: value("MODERATION_API_KEY"),
  turnstileSecret: value("TURNSTILE_SECRET_KEY"),
  cronSecret: value("CRON_SECRET"),
  upstashUrl: value("UPSTASH_REDIS_REST_URL"),
  upstashToken: value("UPSTASH_REDIS_REST_TOKEN"),
  vapidPublicKey: value("NEXT_PUBLIC_VAPID_PUBLIC_KEY"),
  vapidPrivateKey: value("VAPID_PRIVATE_KEY"),
  vapidSubject: value("VAPID_SUBJECT", "mailto:support@abujaconnectspot.com"),
  sentryDsn: value("SENTRY_DSN"),
  legalEntityName: value("LEGAL_ENTITY_NAME", "Abuja Connect Spot"),
  supportPhone: value("SUPPORT_PHONE"),
  facebookUrl: value("NEXT_PUBLIC_FACEBOOK_URL"),
  instagramUrl: value("NEXT_PUBLIC_INSTAGRAM_URL"),
  tiktokUrl: value("NEXT_PUBLIC_TIKTOK_URL", "https://www.tiktok.com/@abuja.connect.spot"),
  smsProvider: value("SMS_PROVIDER", "none"),
  smsApiKey: value("SMS_API_KEY"),
  smsApiUrl: value("SMS_API_URL"),
  smsSenderId: value("SMS_SENDER_ID", "AbujaConnect"),
  paystackWebhookSecret: value("PAYSTACK_WEBHOOK_SECRET"),
} as const;

export function isDatabaseConfigured() {
  return Boolean(serverEnv.tursoDatabaseUrl && serverEnv.tursoAuthToken);
}

export function getAuthSecret() {
  if (serverEnv.authSecret) return serverEnv.authSecret;
  if (process.env.NODE_ENV !== "production") {
    return "abuja-connect-spot-development-secret-change-me";
  }
  throw new Error("AUTH_SECRET is required in production.");
}

// Alias retained for callers that still use the old helper name.
export const isSupabaseAdminConfigured = isDatabaseConfigured;

export function isPaystackConfigured() {
  return Boolean(serverEnv.paystackSecretKey);
}

export function isResendConfigured() {
  return Boolean(serverEnv.resendApiKey);
}

export function isTurnstileConfigured() {
  return Boolean(serverEnv.turnstileSecret);
}

export function assertServerEnv(name: keyof typeof serverEnv) {
  const current = serverEnv[name];
  if (!current) {
    throw new Error(`Missing required server environment variable for "${name}".`);
  }
  return current;
}
