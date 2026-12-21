# Abuja Connect Spot

A premium, verification-first dating platform for singles in Abuja, Nigeria.

Built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Supabase**
(Postgres + Auth + Storage + Realtime + RLS), **Paystack** for subscriptions, and
provider-shaped adapters for video and email. It is designed so the public site
always renders — even with no environment variables configured — while the member
and admin areas explain exactly what still needs to be connected.

> **18+ only.** The app enforces an age gate and an 18+ check on sign-up.
> **Legal pages are review templates, not legal advice** — see
> [`docs/legal-review.md`](docs/legal-review.md).

---

## What's in the box

| Area | Routes | Notes |
| --- | --- | --- |
| Marketing | `/`, `/how-it-works`, `/matches`, `/safety`, `/success-stories`, `/pricing`, `/stories`, `/stories/[slug]`, `/contact` | No fabricated member counts, testimonials or success stories. |
| Legal | `/terms`, `/privacy`, `/community-guidelines`, `/refund-policy` | Each carries a "Template for legal review" notice. |
| Auth | `/login`, `/join`, `/forgot-password`, `/reset-password`, `/suspended`, `/auth/callback`, `/auth/signout` | Supabase email/password + consent metadata; Nigerian phone OTP. |
| Member | `/app` → `/app/discover`, `/app/likes`, `/app/matches`, `/app/matches/[id]`, `/app/people/[id]`, `/app/profile`, `/app/settings`, `/app/billing`, `/app/notifications`, `/app/safety`, `/app/verification`, `/app/video`, `/app/onboarding` | Subscription-gated (with a 3-day grace window). |
| Admin | `/admin`, `/admin/reports`, `/admin/verifications`, `/admin/photos`, `/admin/users`, `/admin/stories`, `/admin/success-stories`, `/admin/faqs`, `/admin/settings`, `/admin/audit` | Role-gated (`moderator` / `admin`). |
| APIs | `/api/*` | See [`docs/supabase-setup.md`](docs/supabase-setup.md) and the route folders for details. |

Feature highlights:

- Neighbourhood-level discovery (Maitama, Wuse 2, Garki, Asokoro, Gwarinpa, Jabi,
  and more) with **approximate distance bands only** — exact coordinates are never
  shown to other members.
- Verification flow: live selfie with a random pose prompt + optional ID, reviewed
  by a human moderator.
- Likes, passes, matches, saved profiles, blocks, reporting.
- Realtime chat (Supabase Realtime) with image messages and read receipts.
- In-app video dates through a provider interface (Daily in production, a clearly
  labelled mock in local development).
- Paystack subscriptions with a **server-verified webhook** as the source of truth.
- Notifications (in-app + optional email + optional web push).
- Account export and soft-delete, with hard deletion handled by a scheduled cron.
- Admin moderation queues, user management, content publishing (editorial stories,
  consented success stories, FAQs), settings and an audit log.

---

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment (optional for the public site)
cp .env.example .env.local
# then fill in the Supabase / Paystack / Resend / video values you have

# 3. Run the dev server
npm run dev
```

Open <http://localhost:3000>.

With **no environment variables**, the marketing and legal pages render fully and
`/app` and `/admin` show a "Backend connection needed" guidance screen instead of
crashing. That is deliberate — it keeps the site presentable and debuggable before
credentials exist.

### Useful scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the Next.js dev server. |
| `npm run build` | Production build. |
| `npm run start` | Start the production server. |
| `npm run typecheck` | `tsc --noEmit`. |
| `npm test` | Unit tests (Vitest). |
| `npm run test:watch` | Unit tests in watch mode. |
| `npm run test:e2e` | Playwright smoke tests (auto-starts the dev server). |
| `npm run test:e2e:install` | Install the Playwright Chromium browser. |
| `npm run verify` | `typecheck` + unit tests. |
| `npm run db:push` | Push `supabase/migrations` to a linked project. |
| `npm run db:reset` | Reset the local Supabase database and apply `supabase/seed.sql`. |
| `npm run db:seed:demo` | Seed safe reference content (areas, plans, settings, FAQs, editorial stories) via the service role. **Never** seeds fake members or testimonials. |

---

## Project layout

```
src/
  app/
    (marketing)/        Public marketing + legal + auth pages
    app/                Authenticated member area
    admin/              Admin/moderation area
    api/                Route handlers (REST-ish JSON APIs)
    auth/               OAuth/email callback and sign-out routes
  components/
    marketing/          Section and page composition
    app/                Member UI
    admin/              Admin UI
    ui/                 Shared primitives (button, card, toast, …)
    shared/             Age gate, cookie consent, configuration guidance
    brand/              Logo and brand art
  lib/
    data/               Server-side data access (member, admin, content)
    supabase/           Browser/server/admin clients + storage helpers
    auth/               Session + access helpers
    server/             Server-only env access
    validation.ts       Zod schemas
    subscriptions.ts    Subscription/entitlement logic (shared)
    billing.ts          Paystack record/cancel helpers (server-only)
    email.ts            Resend transactional email
    video.ts            Video provider interface (Daily + mock)
    moderation.ts       Image moderation adapter (Sightengine + manual)
    notifications.ts    In-app + push notifications
    audit.ts            Audit logging
supabase/
  migrations/           Schema, functions, RLS, realtime publication
  seed.sql              Safe, non-fabricated reference data
scripts/
  seed-demo.mjs         Service-role demo seed (safe reference content only)
docs/                   Setup, launch, walkthrough, legal and asset checklists
tests/
  unit/                 Vitest unit tests
  e2e/                  Playwright smoke tests
```

---

## Environment variables

See [`.env.example`](.env.example) for the full annotated list. The important
groups are:

- **Supabase**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
  `SUPABASE_SERVICE_ROLE_KEY` (server-only).
- **Paystack**: `PAYSTACK_PUBLIC_KEY`, `PAYSTACK_SECRET_KEY`,
  `PAYSTACK_PLAN_CODE_MONTHLY`, optional quarterly/semiannual plan codes.
  Webhook URL: `https://<your-domain>/api/paystack/webhook`.
- **Video**: `VIDEO_PROVIDER=daily|mock`, `VIDEO_PROVIDER_API_KEY`,
  `VIDEO_PROVIDER_DOMAIN`.
- **Email**: `RESEND_API_KEY`, `EMAIL_FROM`, `SUPPORT_EMAIL`.
- **Moderation**: `MODERATION_PROVIDER=sightengine|none`, `MODERATION_API_KEY`.
- **Cron**: `CRON_SECRET` (Vercel sends `Authorization: Bearer $CRON_SECRET`).
- **Push**: `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`.
- **Limiters / analytics / monitoring**: optional Upstash, Sentry, Plausible.

`NEXT_PUBLIC_*` values are exposed to the browser. Never put a service-role key or
any other secret behind a `NEXT_PUBLIC_` name.

---

## Testing

```bash
npm run typecheck   # TypeScript
npm test            # Vitest unit tests
npm run test:e2e    # Playwright smoke tests (needs Chromium)
```

The E2E suite runs in "no-env" mode and asserts the marketing/legal pages render,
that `/app` and `/admin` show configuration guidance, that the age gate and cookie
banner can be dismissed, and that 404 / sitemap / robots behave.

---

## Deployment

Target platform is **Vercel** with a hosted **Supabase** project.

1. Create the Supabase project and apply migrations — see
   [`docs/supabase-setup.md`](docs/supabase-setup.md).
2. Configure Paystack, Resend, the video provider and push keys.
3. Import the repo into Vercel and set the environment variables.
4. Add the Paystack webhook URL and confirm the cron in `vercel.json`
   (`/api/cron/housekeeping`, hourly).
5. Work through [`docs/launch-checklist.md`](docs/launch-checklist.md) before going
   live, and ensure a Nigerian lawyer has approved the legal templates.

`vercel.json` currently schedules one cron: `/api/cron/housekeeping` (`0 * * * *`).
It expires lapsed subscriptions and hard-deletes accounts that have been
soft-deleted for longer than the retention window.

---

## Documentation

- [`DECISIONS.md`](DECISIONS.md) — architecture and product decisions, plus the
  trade-offs behind them.
- [`docs/supabase-setup.md`](docs/supabase-setup.md) — database, auth, storage,
  RLS and realtime setup.
- [`docs/email-setup.md`](docs/email-setup.md) — Resend, sender domain, and email
  flows.
- [`docs/launch-checklist.md`](docs/launch-checklist.md) — pre-launch checklist.
- [`docs/walkthrough-script.md`](docs/walkthrough-script.md) — a scripted product
  walkthrough for demos or QA.
- [`docs/legal-review.md`](docs/legal-review.md) — what a lawyer must review.
- [`docs/assets-checklist.md`](docs/assets-checklist.md) — imagery, brand and
  content assets needed before launch.

---

## Non-negotiables

- **No fake social proof.** No invented member counts, testimonials, success
  stories, ratings, or screenshots of people who don't exist. Success stories stay
  hidden until a real couple gives written consent and an admin publishes one.
- **Server-side payment verification only.** The Paystack webhook is verified with
  HMAC SHA512 and is idempotent; the browser is never trusted to mark a payment as
  successful.
- **Privacy by default.** Neighbourhood + approximate distance only; exact
  coordinates are never displayed. Private storage buckets with signed URLs.
- **Legal pages are templates.** They must be reviewed by a qualified Nigerian
  lawyer before launch.

## Licence

Proprietary. All rights reserved.
