# Decisions

A running log of the non-obvious choices behind Abuja Connect Spot, why they were
made, and what would trigger revisiting them. Keeping this current is part of the
definition of done for any structural change.

---

## Framework & tooling

### Next.js 16 App Router, TypeScript, Tailwind v4
- **Decision:** Build on Next.js 16 App Router with React Server Components,
  TypeScript in strict mode, and Tailwind CSS v4 (PostCSS plugin, CSS-first
  config).
- **Why:** Server Components keep private data on the server, the App Router gives
  per-route layouts and streaming, and Tailwind v4 is the current supported line.
- **Consequences:** Next 16 conventions apply — `src/proxy.ts` for request
  middleware, async `params`/`cookies()`/`headers()`. Older examples may not
  compile.

### Self-hosted fonts
- **Decision:** Bundle Plus Jakarta Sans and Playfair Display via
  `@fontsource-variable/*` rather than Google Fonts.
- **Why:** No third-party font request, better privacy posture (relevant under the
  NDPA), and no layout shift from an external stylesheet.
- **Consequences:** Fonts ship with the app; adding a new family means adding a
  dependency.

### Vitest + Playwright
- **Decision:** Unit tests with Vitest, end-to-end smoke tests with Playwright.
- **Why:** Fast pure-logic tests for validation/subscription/utility code; a small
  browser suite that proves the app still renders with no backend configured.
- **Note:** Vitest 5 requires `vite` as a non-optional peer, so `vite` is a
  devDependency. The config is `vitest.config.mts` to avoid Vite's
  native-config-loader warning.

---

## Brand & content

### No fabricated social proof
- **Decision:** Never seed or hardcode member counts, testimonials, success
  stories, ratings, or fake profile content. Public stats come from
  `getPlatformStats()`, which reports zero (or hides the section) until real data
  exists. Success stories render only when an admin publishes a consented entry.
- **Why:** The brief explicitly forbids fake statistics and testimonials; inventing
  them would also be misleading and, in Nigeria, potentially actionable.
- **Consequences:** Some sections look empty at launch. That is intentional and is
  explained to visitors ("if there are no stories below, it is because we have not
  received consented stories yet").

### Editorial "stories" are guides, not testimonials
- **Decision:** `/stories` hosts practical dating guides authored by the editorial
  team. They are not framed as member success stories.
- **Why:** Gives the site useful, honest SEO content without fabricating couples.

### Abstract brand art, no stock models
- **Decision:** The public site uses a custom abstract SVG hero/logo rather than
  photos of people.
- **Why:** Avoids implying that stock models are members. Member photos are only
  ever real, consented uploads.

---

## Authentication & accounts

### Supabase email/password with consent metadata
- **Decision:** Sign-up uses Supabase email/password and records 18+ and terms
  consent in user metadata. Phone verification uses `updateUser` +
  `verifyOtp` (`phone_change`).
- **Why:** Keeps auth inside Supabase; a Nigerian phone OTP is supported through
  the same identity.
- **Consequences:** SMS delivery depends on Supabase's configured SMS provider;
  the app must tolerate `smsProvider = none` (show clear guidance, don't silently
  pretend a code was sent).

### Account deletion: soft first, hard later
- **Decision:** "Delete account" immediately marks the profile `deleted` and
  revokes access; a scheduled job (`/api/cron/housekeeping`) hard-deletes the
  auth user after 30 days (`ACCOUNT_HARD_DELETE_DAYS`).
- **Why:** Gives a short recovery window and a clean audit trail while still
  honoring deletion. The retention period is documented in the privacy policy.
- **Consequences:** The cron and `CRON_SECRET` are required in production.

### Member writes touching protected fields use the service role
- **Decision:** Routes that must update protected columns (verification status,
  roles, subscription fields, moderation state) perform an explicit session/role
  check and then write with the service-role client.
- **Why:** RLS is the primary guard, but some workflows legitimately touch columns
  members must not write directly. Doing the check in code keeps the intent
  auditable and avoids over-broad RLS update policies.

---

## Data access & privacy

### Public reads go through `public_profiles` / `public_photos`
- **Decision:** Member-facing reads of other members use the `public_profiles` and
  `public_photos` views, never the raw `profiles`/`photos` tables.
- **Why:** The views expose only fields that are safe to show (display name, area,
  approximate age, verification badge, etc.) and omit private columns.
- **Consequences:** New public fields must be added to the view deliberately.

### Location: neighbourhood + approximate band only
- **Decision:** Store an area and (optionally) approximate coordinates used for
  distance ranking, but display only the area name and a distance band
  (`distanceBand()` → "Under 3 km", "3–8 km", …).
- **Why:** Exact location is a safety and stalking risk. The brief requires privacy
  by default.
- **Consequences:** Distance filters are approximate; discovery RPCs take
  `p_lat`/`p_lng` but never return them.

### Incognito is a feature-flagged premium perk
- **Decision:** "Incognito" browsing ships behind a feature flag and is a premium
  capability, off by default.
- **Why:** It changes discovery visibility and needs product/legal sign-off before
  being exposed.

### Private storage + signed URLs, re-encoded uploads
- **Decision:** Supabase Storage buckets are private. Uploads go through a server
  API, are re-encoded with Sharp (stripping EXIF), and are served with short-lived
  signed URLs.
- **Why:** Prevents leaking GPS/camera metadata, blocks hotlinking, and keeps
  original files out of the browser.
- **Consequences:** Image URLs are temporary; components must handle refresh and a
  missing URL gracefully.

---

## Payments

### Paystack behind a provider boundary; webhook is the source of truth
- **Decision:** Subscription checkout goes through Paystack. Server routes
  initialize a transaction and verify it; the **webhook**
  (`/api/paystack/webhook`) is verified with HMAC SHA512, recorded idempotently in
  `webhook_events`, and is what actually activates access.
- **Why:** Client-side "success" callbacks are spoofable. Verifying on the server
  and trusting the signed webhook is the only safe model.
- **Consequences:** The webhook URL must be configured in Paystack; replay/duplicate
  deliveries are safe because events are deduplicated by reference/id.

### Subscription gating lives in one shared helper
- **Decision:** `isSubscriptionActive()` in `src/lib/subscriptions.ts` is the single
  entitlement check. Active/canceled grant access until period end; `past_due` gets
  a 3-day grace window; `expired` gets nothing.
- **Why:** One place to reason about access avoids drift between pages and APIs.

### No bank/card details in the app
- **Decision:** No bank account numbers or card details are stored or hardcoded.
  Paystack hosts checkout and holds payment credentials.
- **Why:** Compliance and basic PCI hygiene.

---

## Discovery, matching & chat

### Discovery via a ranked RPC, not ad-hoc queries
- **Decision:** `discover_candidates(...)` ranks eligible profiles using
  preferences, area, intent, religion, education, verification, online-now,
  approximate distance, and a search query. RLS still applies.
- **Why:** Keeps ranking logic in one place and avoids leaking rows the caller may
  not read.
- **Consequences:** Changing filter semantics means changing the RPC signature and
  every caller together.

### `getProfileRelationship` supplies per-viewer flags
- **Decision:** A single helper returns liked / saved / blocked / matched flags for
  a profile relative to the current viewer.
- **Why:** Avoids N+1 "did I like this person" queries scattered across UI.

### Realtime chat with `replica identity full`
- **Decision:** `messages`, `matches`, and `notifications` are added to the
  `supabase_realtime` publication with `replica identity full`.
- **Why:** Clients can render an update event without a follow-up fetch. RLS still
  filters which rows a subscriber receives.
- **Consequences:** Add only tables whose RLS policies are proven; realtime silently
  drops rows a subscriber can't read.

### Video dates behind an interface; mock mode is explicit
- **Decision:** Video goes through `src/lib/video.ts`. In production it uses Daily
  (room URL rebuilt from `VIDEO_PROVIDER_DOMAIN` + a short-lived meeting token). In
  mock mode it returns `room_url: null` and the UI says the provider isn't
  configured.
- **Why:** Makes the flow testable without a paid provider and prevents the UI from
  pretending a call is ready.

---

## Moderation & trust

### Photo moderation: auto only when configured, otherwise human
- **Decision:** Photos insert as `pending`. If `MODERATION_PROVIDER=sightengine`
  with a key, an automated check can auto-approve/reject; otherwise every photo
  waits for a human in `/admin/photos`.
- **Why:** Fails safe when the vendor is absent; never auto-approves blindly.

### Reports, blocks and unmatch are first-class
- **Decision:** Members can report (with a reason), block, and unmatch immediately.
  Reports land in a moderation queue and never reveal the reporter.
- **Why:** Core safety requirement of the brief.

### Admin content publishing enforces real consent
- **Decision:** A success story cannot be published without a `consent_reference`;
  the publish action validates it.
- **Why:** Prevents publishing a real couple's story without documented consent.

---

## Presentation & resilience

### No-env mode is a supported state
- **Decision:** The marketing/legal site renders with no credentials. `/app` and
  `/admin` return a `ConfigurationRequired` screen from the layout *before*
  rendering children, so page-level redirects don't fire and nothing crashes.
- **Why:** Lets reviewers/demos see the product and makes first-run setup obvious.

### CSP nonce generated in `src/proxy.ts`
- **Decision:** A per-request nonce is generated in the proxy, applied to the CSP
  header, and reused for inline JSON-LD via `headers()`.
- **Why:** Allows a strict script CSP without `unsafe-inline`. JSON-LD needs the
  same nonce to pass.

### Toast portal renders only after mount
- **Decision:** `ToastProvider` mounts its portal in an effect (`mounted` state)
  instead of branching on `typeof document` during render.
- **Why:** The server has no DOM, so the old branch produced different trees on
  server and client and triggered a hydration mismatch.

---

## Cron & operations

### One housekeeping cron
- **Decision:** `vercel.json` schedules `/api/cron/housekeeping` hourly. It expires
  lapsed subscriptions (`expire_lapsed_subscriptions`) and hard-deletes accounts
  past the retention window, then records an audit entry.
- **Why:** One idempotent job is easier to reason about and secure than several
  near-duplicate routes. It is protected by `CRON_SECRET`.
- **Consequences:** If renewal-reminder emails are added later, either extend this
  route or add a new protected route and update `vercel.json` in the same change.

---

## Open questions (deliberately deferred)

- **Payment reconciliation for missed webhooks.** Today the webhook is the source of
  truth plus a server-side verify on return. A periodic "verify recent pending
  payments against Paystack" job would add belt-and-braces coverage; deferred until
  transaction volume justifies it.
- **Renewal reminder emails.** Not yet implemented. Recurring billing is handled by
  Paystack's plans; proactive reminders are a product decision.
- **Distributed rate limiting.** The in-process limiter is fine for a single region
  at launch; Upstash is wired but optional.
- **Multi-month plans.** Seeded but disabled behind the `multiMonthPlans` feature
  flag until pricing is finalized.
