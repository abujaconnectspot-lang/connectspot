/**
 * Shared, client-safe brand constants.
 * Server-only configuration lives in `src/lib/server/env.ts`.
 */

function resolveSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  if (configured && /^https?:\/\//i.test(configured)) {
    const isLocal = /localhost|127\.0\.0\.1/i.test(configured);
    if (!isLocal || process.env.NODE_ENV !== "production") return configured;
  }
  return "https://abujaconnectspot.com";
}

export const SITE = {
  name: "Abuja Connect Spot",
  shortName: "ACS",
  tagline: "Where love meets Nigeria and beyond.",
  description:
    "A verification-first dating space for adults in Nigeria, United States, United Kingdom, Canada, Ghana, South Africa and other supported countries. Meet intentional singles through real profiles, private chat and in-app video dates.",
  url: resolveSiteUrl(),
  email: "support@abujaconnectspot.com",
  locale: "en_NG",
  twitterHandle: "@abujaconnectspot",
} as const;

export const SOCIAL_LINKS = {
  facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "",
  tiktok: process.env.NEXT_PUBLIC_TIKTOK_URL ?? "https://www.tiktok.com/@abuja.connect.spot",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "",
} as const;

export const MIN_AGE = 18;
export const MAX_PHOTOS = 6;
export const MIN_PHOTOS = 2;
export const DAILY_LIKE_LIMIT = 100;
export const DAILY_SUPER_LIKE_LIMIT = 5;
export const MESSAGE_RATE_LIMIT = { limit: 30, windowSeconds: 60 };
export const LIKE_RATE_LIMIT = { limit: 40, windowSeconds: 60 };
export const REPORT_RATE_LIMIT = { limit: 5, windowSeconds: 3600 };

export const PRICE_KOBO = 2_000_000; // ₦20,000
export const PRICE_DISPLAY = "₦20,000";
export const QUARTERLY_PRICE_KOBO = 5_500_000; // ₦55,000 for 3 months
export const QUARTERLY_PRICE_DISPLAY = "₦55,000";
export const QUARTERLY_MONTHLY_EQUIVALENT = "₦18,333";
export const MONEY_BACK_DAYS = 7;
export const GRACE_PERIOD_DAYS = 3;
export const ACCOUNT_HARD_DELETE_DAYS = 30;

/** Approximate neighbourhood coordinates. Only the area name is ever shown publicly. */
export const ABUJA_AREAS = [
  { name: "Maitama", lat: 9.086, lng: 7.495, featured: true, blurb: "Quiet, leafy streets and upscale lounges." },
  { name: "Wuse 2", lat: 9.078, lng: 7.476, featured: true, blurb: "Buzzing restaurants, rooftops and nightlife." },
  { name: "Garki", lat: 9.033, lng: 7.483, featured: true, blurb: "Central, connected and always alive." },
  { name: "Asokoro", lat: 9.045, lng: 7.528, featured: true, blurb: "Calm hills and a more discreet pace." },
  { name: "Gwarinpa", lat: 9.107, lng: 7.404, featured: true, blurb: "Space, greenery and great local spots." },
  { name: "Jabi", lat: 9.067, lng: 7.427, featured: true, blurb: "Lakeside evenings and lively hangouts." },
  { name: "Utako", lat: 9.064, lng: 7.449, featured: true, blurb: "Work, food and after-dark energy." },
  { name: "Wuye", lat: 9.055, lng: 7.452, featured: true, blurb: "A growing favourite for young professionals." },
  { name: "Life Camp", lat: 9.087, lng: 7.405, featured: false, blurb: "Relaxed residential living." },
  { name: "Katampe", lat: 9.094, lng: 7.465, featured: false, blurb: "Hillside views and new estates." },
  { name: "Guzape", lat: 9.055, lng: 7.52, featured: false, blurb: "Quiet, elevated and scenic." },
  { name: "Central Area", lat: 9.057, lng: 7.495, featured: false, blurb: "The heart of the city." },
  { name: "Apo", lat: 9.003, lng: 7.48, featured: false, blurb: "Friendly neighbourhood energy." },
  { name: "Durumi", lat: 9.03, lng: 7.47, featured: false, blurb: "Close to everything, easy to love." },
  { name: "Mabushi", lat: 9.07, lng: 7.46, featured: false, blurb: "Business by day, cosy by night." },
  { name: "Lugbe", lat: 8.958, lng: 7.377, featured: false, blurb: "Airport-side and growing fast." },
  { name: "Kubwa", lat: 9.158, lng: 7.324, featured: false, blurb: "Big community, big hearts." },
  { name: "Jikwoyi", lat: 9.016, lng: 7.558, featured: false, blurb: "A quieter edge of the capital." },
  { name: "Other (Abuja)", lat: 9.057, lng: 7.495, featured: false, blurb: "Somewhere else in the FCT." },
  // International members (welcome).
  { name: "United States", lat: 39.8283, lng: -98.5795, featured: false, blurb: "Joining from the United States." },
  { name: "United Kingdom", lat: 55.3781, lng: -3.436, featured: false, blurb: "Joining from the United Kingdom." },
  { name: "Canada", lat: 56.1304, lng: -106.3468, featured: false, blurb: "Joining from Canada." },
  { name: "France", lat: 46.2276, lng: 2.2137, featured: false, blurb: "Joining from France." },
  { name: "Other (International)", lat: 0, lng: 0, featured: false, blurb: "Somewhere else in the world." },
] as const;

export const AREA_NAMES = ABUJA_AREAS.map((area) => area.name);

const INTERNATIONAL_AREA_NAMES = new Set([
  "United States",
  "United Kingdom",
  "Canada",
  "France",
  "Other (International)",
]);

export const NIGERIAN_AREAS = ABUJA_AREAS.filter((area) => !INTERNATIONAL_AREA_NAMES.has(area.name));
export const INTERNATIONAL_AREAS = ABUJA_AREAS.filter((area) =>
  INTERNATIONAL_AREA_NAMES.has(area.name),
);

/** Stable, URL-safe slug for every area page (Abuja neighbourhood and international). */
export function areaSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getAreaBySlug(slug: string) {
  return ABUJA_AREAS.find((area) => areaSlug(area.name) === slug) ?? null;
}

export const AREA_SLUGS = ABUJA_AREAS.map((area) => areaSlug(area.name));

export const GENDERS = [
  { value: "woman", label: "Woman" },
  { value: "man", label: "Man" },
  { value: "non_binary", label: "Non-binary" },
] as const;

export const INTENTS = [
  { value: "serious", label: "A serious relationship", short: "Serious" },
  { value: "casual", label: "Something casual", short: "Casual" },
  { value: "friendship", label: "Friendship first", short: "Friendship" },
  { value: "marriage", label: "Marriage-minded", short: "Marriage" },
] as const;

export const INTERESTS = [
  "Afrobeats",
  "Amapiano",
  "Live music",
  "Food & restaurants",
  "Coffee dates",
  "Movies",
  "Gaming",
  "Reading",
  "Travel",
  "Fitness",
  "Football",
  "Basketball",
  "Yoga",
  "Art & design",
  "Photography",
  "Fashion",
  "Cooking",
  "Faith",
  "Volunteering",
  "Entrepreneurship",
  "Tech",
  "Board games",
  "Hiking",
  "Dancing",
] as const;

export const RELIGIONS = [
  "Christianity",
  "Islam",
  "Traditional",
  "Spiritual",
  "Prefer not to say",
] as const;

export const EDUCATION_LEVELS = [
  "Secondary school",
  "Diploma / NCE",
  "Bachelor's degree",
  "Master's degree",
  "Doctorate",
  "Professional certification",
  "Prefer not to say",
] as const;

export const REPORT_REASONS = [
  { value: "fake_profile", label: "Fake profile or impersonation" },
  { value: "scam", label: "Scam, fraud or request for money" },
  { value: "harassment", label: "Harassment or abusive behaviour" },
  { value: "solicitation", label: "Sex work or solicitation" },
  { value: "inappropriate", label: "Inappropriate photos or content" },
  { value: "underage", label: "Suspected underage user" },
  { value: "spam", label: "Spam or advertising" },
  { value: "other", label: "Something else" },
] as const;

export const SAFETY_TIPS = [
  {
    title: "Meet in public first",
    body: "Choose a busy café, restaurant or mall in Abuja. Tell a trusted friend where you are going and who you are meeting.",
  },
  {
    title: "Keep conversations in-app",
    body: "Scammers push you to WhatsApp or Telegram quickly. You can report and block anyone from our chat screen.",
  },
  {
    title: "Never send money",
    body: "No genuine match needs airtime, transport fare, hospital bills or crypto. Requests for money are a major red flag.",
  },
  {
    title: "Arrange your own transport",
    body: "Go and leave on your own terms. Share your live location with a friend and keep your phone charged.",
  },
  {
    title: "Trust your instincts",
    body: "If something feels off, leave. You never owe anyone your time, your location or an explanation.",
  },
  {
    title: "Use video dates early",
    body: "A short in-app video date helps confirm the person matches their photos before you meet in person.",
  },
] as const;

export const ICEBREAKERS = [
  "The best spot in Abuja for a first date is…",
  "Amapiano or Afrobeats for a night out?",
  "What's one thing you'd love to do in Abuja this month?",
  "Sweet or spicy — how do you take your food?",
  "What made you smile this week?",
  "If we planned a perfect Saturday, where would we start?",
] as const;

export const PUBLIC_NAV = [
  { href: "/", label: "Home" },
  { href: "/matches", label: "Matches" },
  { href: "/stories", label: "Stories" },
  { href: "/safety", label: "Safety" },
  { href: "/success-stories", label: "Success Stories" },
] as const;

export const FOOTER_LINKS = {
  explore: [
    { href: "/how-it-works", label: "How it works" },
    { href: "/areas", label: "Meet by area" },
    { href: "/pricing", label: "Pricing" },
    { href: "/matches", label: "Free profile preview" },
    { href: "/stories", label: "Journal" },
    { href: "/success-stories", label: "Success stories" },
  ],
  support: [
    { href: "/safety", label: "Safety centre" },
    { href: "/contact", label: "Contact us" },
    { href: "/pricing#billing", label: "Billing & cancellation" },
    { href: "/login", label: "Member login" },
  ],
  legal: [
    { href: "/terms", label: "Terms of Service" },
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/community-guidelines", label: "Community Guidelines" },
    { href: "/refund-policy", label: "Refund Policy" },
  ],
} as const;

export const LEGAL_VERSION = "2026-01";

export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
