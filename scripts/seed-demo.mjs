#!/usr/bin/env node
/**
 * Abuja Connect Spot — demo seed (Supabase JS, service role)
 * -----------------------------------------------------------------------------
 * Seeds ONLY safe, real, non-fabricated reference content:
 *   • Abuja areas
 *   • subscription plans
 *   • app settings / feature flags
 *   • published FAQs
 *   • editorial "stories" (guides written by the editorial team)
 *
 * It deliberately does NOT create members, photos, matches, messages,
 * testimonials or success stories. Success stories stay hidden until a real
 * couple gives written consent and an admin publishes one from /admin.
 *
 * The editorial stories below mirror `src/content/stories.ts` (FALLBACK_STORIES),
 * which is what the public site renders before the database has any rows. Seeding
 * them here lets you exercise the database-backed path in a staging project.
 *
 * Usage:
 *   node scripts/seed-demo.mjs
 *   node scripts/seed-demo.mjs --stories-only
 *
 * Requires (in .env.local or the process environment):
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

// -----------------------------------------------------------------------------
// Minimal env loading (no dotenv dependency). Node 24's loadEnvFile is used when
// available; otherwise we parse .env.local / .env ourselves.
// -----------------------------------------------------------------------------
function loadEnvFile(path) {
  if (!existsSync(path)) return;
  const contents = readFileSync(path, "utf8");
  for (const rawLine of contents.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    if (!key || process.env[key] !== undefined) continue;
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

const root = process.cwd();
loadEnvFile(resolve(root, ".env.local"));
loadEnvFile(resolve(root, ".env"));

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!SUPABASE_URL || !SERVICE_ROLE) {
  console.error(
    "\n[seed-demo] Missing credentials.\n" +
      "Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local,\n" +
      "or run the SQL seed instead: supabase db reset (applies supabase/seed.sql).\n",
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const storiesOnly = process.argv.includes("--stories-only");

// -----------------------------------------------------------------------------
// Reference data
// -----------------------------------------------------------------------------
const AREAS = [
  ["Maitama", 9.086, 7.495, true, "Quiet, leafy streets and upscale lounges."],
  ["Wuse 2", 9.078, 7.476, true, "Buzzing restaurants, rooftops and nightlife."],
  ["Garki", 9.033, 7.483, true, "Central, connected and always alive."],
  ["Asokoro", 9.045, 7.528, true, "Calm hills and a more discreet pace."],
  ["Gwarinpa", 9.107, 7.404, true, "Space, greenery and great local spots."],
  ["Jabi", 9.067, 7.427, true, "Lakeside evenings and lively hangouts."],
  ["Utako", 9.064, 7.449, true, "Work, food and after-dark energy."],
  ["Wuye", 9.055, 7.452, true, "A growing favourite for young professionals."],
  ["Life Camp", 9.087, 7.405, false, "Relaxed residential living."],
  ["Katampe", 9.094, 7.465, false, "Hillside views and new estates."],
  ["Guzape", 9.055, 7.52, false, "Quiet, elevated and scenic."],
  ["Central Area", 9.057, 7.495, false, "The heart of the city."],
  ["Apo", 9.003, 7.48, false, "Friendly neighbourhood energy."],
  ["Durumi", 9.03, 7.47, false, "Close to everything, easy to love."],
  ["Mabushi", 9.07, 7.46, false, "Business by day, cosy by night."],
  ["Lugbe", 8.958, 7.377, false, "Airport-side and growing fast."],
  ["Kubwa", 9.158, 7.324, false, "Big community, big hearts."],
  ["Jikwoyi", 9.016, 7.558, false, "A quieter edge of the capital."],
  ["Other (Abuja)", 9.057, 7.495, false, "Somewhere else in the FCT."],
  ["United States", 39.8283, -98.5795, false, "Joining from the United States."],
  ["United Kingdom", 55.3781, -3.436, false, "Joining from the United Kingdom."],
  ["Canada", 56.1304, -106.3468, false, "Joining from Canada."],
  ["France", 46.2276, 2.2137, false, "Joining from France."],
  ["Other (International)", 0, 0, false, "Somewhere else in the world."],
].map(([name, lat, lng, featured, blurb]) => ({ name, lat, lng, featured, blurb }));

const PLANS = [
  { code: "premium_monthly", name: "Premium Monthly", amount_kobo: 2000000, interval: "monthly", interval_months: 1, active: true },
  { code: "premium_quarterly", name: "Premium 3 Months", amount_kobo: 5500000, interval: "quarterly", interval_months: 3, active: true },
  { code: "premium_semiannual", name: "Premium 6 Months", amount_kobo: 10000000, interval: "semiannual", interval_months: 6, active: false },
];

const SETTINGS = [
  { key: "announcement", value: { enabled: false, message: "" } },
  {
    key: "feature_flags",
    value: {
      multiMonthPlans: true,
      videoDates: true,
      incognito: false,
      stories: true,
      pushNotifications: true,
    },
  },
  { key: "pricing_note", value: { text: "" } },
];

const FAQS = [
  {
    question: "What does membership cost?",
    answer:
      "Membership is ₦20,000 per month, or ₦55,000 for 3 months. Full access includes discovery, chat and video dates. There are no credit packs, boosts or pay-per-message fees.",
    category: "Membership",
    position: 1,
  },
  {
    question: "Can I look around before paying?",
    answer:
      "Yes. You can create an account, complete the 18+ age check and preview how discovery works for free. Likes, full discovery, chat and video dates need an active membership. You always see the price and renewal terms before checkout.",
    category: "Membership",
    position: 2,
  },
  {
    question: "How does verification work?",
    answer:
      "You take a live selfie in the app using a random pose prompt. A human moderator compares it with your profile photos and approves or rejects it. Phone codes for Nigeria, the US, UK, Canada and France are supported. Optional ID verification adds a higher trust badge.",
    category: "Trust & safety",
    position: 3,
  },
  {
    question: "What if it is not right for me?",
    answer:
      "Your first payment has a 7-day money-back guarantee. Email support within 7 days of that payment and we will refund it. You can also cancel any time and keep access until the end of the paid period. See the Refund Policy for full terms.",
    category: "Billing",
    position: 4,
  },
  {
    question: "How do I cancel my subscription?",
    answer:
      "Sign in, open Billing, and choose Cancel subscription. Your access continues until the end of the period you have already paid for, and you will not be charged again. You can also email support and we will help you cancel.",
    category: "Billing",
    position: 5,
  },
  {
    question: "Will people see my exact location?",
    answer:
      "No. We only show your chosen area and an approximate distance band. Your exact coordinates are never displayed to other members, and you can hide your online status.",
    category: "Privacy",
    position: 6,
  },
  {
    question: "What payment methods can I use?",
    answer:
      "Payments are processed securely by Paystack. You can pay with a debit or credit card, bank transfer or USSD. We verify every payment on our server; your card details never pass through our servers and we do not store them.",
    category: "Billing",
    position: 7,
  },
  {
    question: "How do I report someone?",
    answer:
      "Use the report button on a profile or inside a chat, choose the closest reason and add any details. You can also block or unmatch immediately. Reports go to our moderation queue, and we do not tell the other person who reported them.",
    category: "Trust & safety",
    position: 8,
  },
  {
    question: "How is my data protected?",
    answer:
      "We follow the Nigeria Data Protection Act 2023. We collect only what we need, restrict access with row-level security, and give you tools to export or delete your data. Read our Privacy Policy for the full details and your rights.",
    category: "Privacy",
    position: 9,
  },
  {
    question: "What if nobody is near me?",
    answer:
      "Abuja is our home base, but membership is open internationally. You can choose an Abuja neighbourhood or a country such as the United States, United Kingdom, Canada or France. We would rather wait for a real match than fill the app with fake profiles.",
    category: "Discovery",
    position: 10,
  },
];

// Editorial guides — mirrors src/content/stories.ts. Safe, non-fabricated content.
const STORIES = [
  {
    slug: "safe-first-dates-in-abuja",
    title: "First dates in Abuja that actually feel safe",
    excerpt:
      "Public, easy to leave, and good for real conversation. Six Abuja date ideas that put comfort and safety first.",
    category: "Safety",
    author_name: "Abuja Connect Spot editorial team",
    cover_gradient: "from-[#3A1230] via-[#1B0F24] to-[#0B0B10]",
    content: `Meeting someone new should feel exciting, not risky. The best first dates do three things: they happen in public, they are easy to leave, and they leave room for genuine conversation.

## Choose a place you already know

Familiarity is an underrated safety tool. Pick a café or restaurant you have visited before, ideally in a busy area such as Wuse 2, Maitama, Jabi or Garki. You will know where the exits are, how the staff behave and whether the environment feels right.

Avoid meeting at a private residence, a hotel room or an isolated location for a first date. No matter how convincing the conversation has been, those settings remove your options.

## Six low-pressure ideas

1. **A daytime coffee in Wuse 2.** Easy to end after one cup, easy to extend if the conversation flows.
2. **Lunch at a busy Jabi restaurant.** Public, casual and usually less pressured than dinner.
3. **A gallery or cultural centre visit.** There is always something to talk about when the room changes.
4. **Mini golf or a games lounge in Garki.** Shared activity takes the edge off first-date nerves.
5. **A walk in a popular, well-trafficked park or garden.** Keep it daytime and stay in the main areas.
6. **A short in-app video date first.** It confirms the person matches their photos before you commit to meeting.

## Tell someone your plan

Send a friend the name of the venue, the time and the name your match uses on the app. Agree a check-in message and a simple code word you can use if you want a call to leave. Keep your own transport arrangements, especially on the way home.

## Stay in control of your drink and your phone

Order your own drink, keep it in sight, and avoid leaving your bag or phone unattended. It is completely okay to say no to a second venue, a lift or anything else you are not comfortable with.

## Use the app's safety tools

Every profile and chat has a report option. If someone pressures you for money, pushes you off the platform immediately, or behaves aggressively, report and block them. Our moderation team reviews reports, and you can unmatch at any time.

> Safety is not a mood; it is a plan. A good match will respect that plan without making you feel difficult.

First dates are meant to be simple. Meet somewhere you can be seen, keep a friend in the loop, and trust the feeling you get when something is off.`,
  },
  {
    slug: "green-flags-healthy-early-dating",
    title: "Green flags: what healthy early dating looks like",
    excerpt:
      "Consistency, clear intentions and respectful boundaries matter more than a perfect opener. Here's what to look for.",
    category: "Dating",
    author_name: "Abuja Connect Spot editorial team",
    cover_gradient: "from-[#143023] via-[#121A1B] to-[#0B0B10]",
    content: `Chemistry gets you to the first date. Green flags tell you whether to go on a second one.

## They say what they mean

A healthy match is clear about what they want — or clear that they are still figuring it out. You do not have to decode mixed signals every day. If they say they will call, they call. If they say they are looking for something serious, their behaviour matches their words.

## They respect a small no

You might decline a late-night call, a last-minute venue change or a request for your phone number. Watch how they react. A mature person accepts a boundary without sulking, guilt-tripping or pushing again.

## They are consistent

Consistency is not about texting every hour. It is about showing up when it matters and communicating when plans change. Early dating is a preview of a relationship's rhythms; chaos at week one rarely becomes calm at month six.

## They keep the conversation balanced

Good matches ask questions, remember details and share pieces of themselves without making the whole conversation about them. They do not rush intimacy, demand photos, or imply that you owe them anything because they paid for dinner.

## They are comfortable with verification

A verified member has taken a live selfie and had it reviewed. If someone becomes defensive or angry about basic safety checks, treat that as information. Genuine people understand why an Abuja dating platform takes verification seriously.

## They are not in a hurry to isolate you

Watch out for someone who wants you off the app immediately, discourages you from telling friends, or asks for financial help. Healthy interest does not require secrecy or rescue.

> The right person does not make you feel lucky to be treated with basic respect.

## A simple check-in

After a date, ask yourself three questions: Did I feel safe? Did I feel like myself? Would I be comfortable telling a friend the full story? If the answer to any of those is no, you are allowed to stop.

Green flags are not perfection. They are patterns of care that make space for you to be you.`,
  },
  {
    slug: "abuja-dating-intentions-clear-communication",
    title: "Intentions, not guesswork: a calmer way to date in Abuja",
    excerpt:
      "Talking about what you want early is not too much. A practical guide to honest, low-drama dating conversations.",
    category: "Relationships",
    author_name: "Abuja Connect Spot editorial team",
    cover_gradient: "from-[#2C1436] via-[#1A1020] to-[#0B0B10]",
    content: `Dating gets simpler when people stop treating "what are you looking for?" as a trick question.

## Say your intention in plain language

Your profile lets you pick serious, casual, friendship or marriage-minded. These are starting points, not promises. Use them to filter out glaring mismatches early: someone who wants a serious relationship and someone who wants a casual connection are both okay — they just may not be a match for each other.

## Ask early, without an interrogation

A useful question after a little rapport sounds like: "I'm enjoying this. Can I ask what you're hoping to find on here?" Keep it curious rather than accusatory. If the answer is unclear, ask what that looks like in practice.

## Watch effort, not just words

Intentions become real through behaviour: making time, remembering plans, introducing consistency. Someone can say all the right things and still treat you like an option. Believe patterns over promises.

## Be honest about pace

You might want to video date first, meet only in public, or take things slowly. Say so without apologising. The goal is not to be universally liked; it is to find someone who fits the way you actually want to live.

## Handle a mismatch with grace

If what you want does not line up, you can end things kindly and quickly. "I've really enjoyed meeting you, but I don't think we're looking for the same thing" is a complete sentence. You do not owe a debate or a friendship you do not want.

## Protect your peace online

You can unmatch, restrict notifications and block without explanation. Clear communication is for your own clarity too — it includes telling yourself the truth when a situation is draining you.

> Clarity is not a mood killer. It is the shortest route to the connection you actually want.

Abuja is full of people who are ready for something real. The quickest way to find them is to be honest about what you are ready for too.`,
  },
  {
    slug: "spot-a-romance-scam-nigeria",
    title: "How to spot a romance scam before it costs you",
    excerpt:
      "Urgency, isolation, too-good-to-be-true stories and requests for money. The patterns that matter more than perfect grammar.",
    category: "Safety",
    author_name: "Abuja Connect Spot editorial team",
    cover_gradient: "from-[#351219] via-[#1C1016] to-[#0B0B10]",
    content: `Romance fraud is not always obvious. The people behind it are patient, scripted and often very good at sounding like exactly what you need.

## The pattern matters more than the story

A scammer may claim to be a soldier abroad, an oil worker, a doctor, or someone stuck in a foreign country. The details change; the pattern does not. They move fast, create urgency and eventually need you to solve a problem with money.

## Red flags to take seriously

- **A relationship that accelerates strangely fast.** Love bombing — constant affection and future-planning before you have met — is a common setup.
- **Refusal to video chat.** Especially when they have an elaborate reason every single time.
- **Requests for money.** Transport, hospital fees, customs fees, data, food, crypto "investments" — no emergency should be funded by a stranger you have not met.
- **Links and apps off-platform.** Scammers often ask you to move to WhatsApp or Telegram to avoid platform detection.
- **Requests for nude photos or compromising images.** These can become blackmail material. Never share what you would not want made public.
- **A sudden "opportunity".** If a match offers a profitable investment, a crypto lesson or a business deal, stop. This is a classic financial scam.

## Slow down on purpose

Scammers depend on urgency. Give yourself at least 24 hours before responding to any emotionally charged request. Talk to a friend about the story. Search the exact phrases they use; many scripts repeat across victims.

## Keep evidence and report

Do not delete the conversation. In the app, use the report button on the profile or chat, and choose the closest reason. If money has already moved, contact your bank immediately and report to the Nigeria Police Force and the Economic and Financial Crimes Commission (EFCC). You can also report to the platform where the conversation took place.

## You are not naive

People from every background have been targeted. The shame that scam artists rely on keeps victims silent. Telling someone is part of stopping the harm.

> Love does not arrive with a bill attached. If money becomes part of the first few weeks, it is not a dating problem — it is a fraud problem.

Use the app's report tool freely. Our moderation team reviews reports, and repeat offenders are removed.`,
  },
];

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------
function fail(label, error) {
  console.error(`[seed-demo] ${label} failed:`, error?.message ?? error);
  process.exitCode = 1;
}

async function upsertAreas() {
  const { error } = await supabase.from("areas").upsert(AREAS, { onConflict: "name" });
  if (error) return fail("areas", error);
  console.log(`[seed-demo] ✓ areas (${AREAS.length})`);
}

async function upsertPlans() {
  const { error } = await supabase.from("plans").upsert(PLANS, { onConflict: "code" });
  if (error) return fail("plans", error);
  console.log(`[seed-demo] ✓ plans (${PLANS.length})`);
}

async function upsertSettings() {
  const rows = SETTINGS.map((row) => ({ ...row, updated_at: new Date().toISOString() }));
  const { error } = await supabase.from("app_settings").upsert(rows, { onConflict: "key" });
  if (error) return fail("app_settings", error);
  console.log(`[seed-demo] ✓ app_settings (${SETTINGS.length})`);
}

async function upsertFaqs() {
  // faqs has no natural unique key, so insert only questions that are missing.
  const { data: existing, error: readError } = await supabase.from("faqs").select("question");
  if (readError) return fail("faqs (read)", readError);
  const existingQuestions = new Set((existing ?? []).map((row) => row.question));
  const rows = FAQS.filter((faq) => !existingQuestions.has(faq.question)).map((faq) => ({
    ...faq,
    published: true,
  }));
  if (rows.length === 0) {
    console.log("[seed-demo] ✓ faqs (already present)");
    return;
  }
  const { error } = await supabase.from("faqs").insert(rows);
  if (error) return fail("faqs", error);
  console.log(`[seed-demo] ✓ faqs (+${rows.length})`);
}

async function upsertStories() {
  const now = new Date().toISOString();
  const rows = STORIES.map((story) => ({
    ...story,
    status: "published",
    published_at: now,
    updated_at: now,
  }));
  const { error } = await supabase.from("stories").upsert(rows, { onConflict: "slug" });
  if (error) return fail("stories", error);
  console.log(`[seed-demo] ✓ stories (${STORIES.length})`);
}

async function reportSkipped() {
  const { count, error } = await supabase
    .from("success_stories")
    .select("id", { count: "exact", head: true });
  if (error) return fail("success_stories (count)", error);
  console.log(
    `[seed-demo] • success_stories: ${count ?? 0} (not seeded — requires real written consent; stays hidden until published in /admin)`,
  );

  const { count: members, error: memberError } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true });
  if (memberError) return fail("profiles (count)", memberError);
  console.log(
    `[seed-demo] • members: ${members ?? 0} (not seeded — sign up real test accounts through /join)`,
  );
}

// -----------------------------------------------------------------------------
// Main
// -----------------------------------------------------------------------------
async function main() {
  console.log("\n[seed-demo] Seeding safe reference content…\n");
  if (!storiesOnly) {
    await upsertAreas();
    await upsertPlans();
    await upsertSettings();
    await upsertFaqs();
  }
  await upsertStories();
  await reportSkipped();

  if (process.exitCode) {
    console.error("\n[seed-demo] Finished with errors.\n");
  } else {
    console.log("\n[seed-demo] Done. No fake members, testimonials or success stories were created.\n");
  }
}

main().catch((error) => {
  console.error("[seed-demo] Unexpected error:", error);
  process.exit(1);
});
