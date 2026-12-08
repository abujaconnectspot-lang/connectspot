# Supabase setup

This guide takes you from an empty Supabase project to a database that the app can
use: schema, functions, RLS, storage buckets, realtime, and seed data.

> Everything here is idempotent and safe to re-run where possible. Applying
> migrations to a **production** project should be done with `supabase db push`
> against a linked project, not by pasting SQL into the dashboard.

---

## 1. Prerequisites

- A Supabase project (Postgres 17 is what `supabase/config.jsonc` targets).
- The Supabase CLI (`npm i -g supabase` or `npx supabase`).
- Project credentials from **Project Settings → API**:
  - `NEXT_PUBLIC_SUPABASE_URL` — the project URL.
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — the anon/publishable key.
  - `SUPABASE_SERVICE_ROLE_KEY` — **server only**, never shipped to the browser.

Put them in `.env.local` (copy `.env.example` first). The service-role key bypasses
RLS, so treat it like a password.

---

## 2. Apply migrations

Migrations live in `supabase/migrations/` and are applied in filename order:

| File | Contents |
| --- | --- |
| `20261208000001_schema.sql` | Tables, indexes, constraints, storage buckets. |
| `20261208000002_functions.sql` | Triggers + RPCs (`handle_new_user`, `handle_new_like`, `mark_match_read`, `platform_stats`, `discover_candidates`, `expire_lapsed_subscriptions`, …). |
| `20261208000003_rls.sql` | Row Level Security policies and `public_profiles` / `public_photos` views. |
| `20261208000004_realtime.sql` | Adds `messages`, `matches`, `notifications` to `supabase_realtime` and sets `replica identity full`. |

### Option A — hosted project (recommended for staging/production)

```bash
supabase login
supabase link --project-ref <your-project-ref>
supabase db push
```

### Option B — local development

```bash
supabase start          # boots Postgres, Auth, Storage, Studio, etc.
supabase db reset       # applies migrations then supabase/seed.sql
```

`supabase/config.jsonc` already points the seed at `./seed.sql`.

### Option C — SQL editor (last resort)

Open each migration in the Supabase SQL editor and run them in order. This works
but makes future diffs harder; prefer the CLI.

---

## 3. What gets created

### Tables

`areas`, `profiles`, `photos`, `preferences`, `likes`, `passes`, `matches`,
`match_reads`, `messages`, `video_sessions`, `blocks`, `reports`,
`verification_requests`, `saved_profiles`, `plans`, `subscriptions`, `payments`,
`webhook_events`, `notifications`, `push_subscriptions`, `stories`,
`success_stories`, `faqs`, `app_settings`, `consents`, `audit_log`.

### Views

- `public_profiles` — the only shape other members may read. Exposes display name,
  area, intent, approximate age, verification badge, etc. Never exact location.
- `public_photos` — approved photos only, joined to `public_profiles`.

Member-facing reads go through these views. Do not add public fields to the base
tables without also reviewing the views.

### RPCs / functions

- `handle_new_user()` — trigger that creates a `profiles` row on sign-up.
- `handle_new_like()` — creates a match when two people like each other.
- `mark_match_read(uuid)` — read receipts.
- `platform_stats()` — real counts for the public site (zeros/hidden when empty).
- `discover_candidates(...)` — ranked discovery. Parameters:
  `p_age_min, p_age_max, p_areas, p_intents, p_religions, p_education,
  p_verified_only, p_online_now, p_distance_km, p_query, p_lat, p_lng, p_limit,
  p_offset`.
- `expire_lapsed_subscriptions()` — flips lapsed subscriptions to `expired`; called
  by the housekeeping cron.
- Helper predicates: `current_user_role()`, `is_admin()`, `is_moderator()`,
  `is_match_participant(uuid)`.
- `guard_profile_change()` — prevents members from changing protected columns.

### Storage buckets (all private)

| Bucket | Used for |
| --- | --- |
| `profile-photos` | Member profile photos. |
| `chat-images` | Images sent inside a chat. |
| `verification` | Selfie/ID verification uploads. |

All three are private, capped at 8 MiB, and accept common image MIME types. The app
serves them via short-lived signed URLs after re-encoding uploads with Sharp (EXIF
stripped).

---

## 4. Auth configuration

In **Authentication → Providers → Email**:

- Enable email/password.
- Set the **Site URL** to `https://<your-domain>` in production and
  `http://localhost:3000` locally.
- Add redirect URLs for `/auth/callback` and `/reset-password` on each origin, e.g.
  `https://<your-domain>/auth/callback`,
  `https://<your-domain>/reset-password`,
  `http://localhost:3000/auth/callback`,
  `http://localhost:3000/reset-password`.

For **Nigerian phone OTP**, the app calls `updateUser({ phone })` then
`verifyOtp({ type: "phone_change" })`. That requires an SMS provider (Twilio or
similar) configured in **Authentication → Providers → Phone**. If SMS is not
configured, the phone section shows guidance and does not pretend a code was sent.

`config.jsonc` sets `jwt_expiry = 3600`, refresh-token rotation on, and a minimum
password length of 6 for local dev. For production, raise the minimum length and
consider enabling email confirmations.

---

## 5. Realtime

`20261208000004_realtime.sql` publishes `messages`, `matches`, and `notifications`
and sets `replica identity full` so update events carry the whole row.

- If the `supabase_realtime` publication already exists (hosted Supabase), the
  migration adds tables to it and ignores duplicates.
- A self-hosted Postgres without the publication gets one created.
- Realtime obeys RLS: a subscriber only receives rows they are allowed to `select`.
  If a table stops streaming, check its RLS policies first.

Confirm under **Database → Publications** that the three tables are listed.

---

## 6. Seed data

Two seeds exist and neither creates fake members or testimonials:

- `supabase/seed.sql` — areas, plans, settings, FAQs, and editorial guides. Applied
  automatically by `supabase db reset`.
- `scripts/seed-demo.mjs` — the same safe reference content via the service role,
  for a hosted project. Usage:

  ```bash
  npm run db:seed:demo
  npm run db:seed:demo -- --stories-only
  ```

  It requires `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in
  `.env.local` or the process environment. It **skips** members and success
  stories and prints a note explaining why.

Create real test members by signing up through `/join`. Grant yourself admin with
the SQL below (replace the UUID with your own from **Authentication → Users**):

```sql
update public.profiles set role = 'admin' where id = '<your-user-uuid>';
```

Then sign out and back in so the new role is read.

---

## 7. Verifying the setup

1. `npm run dev`, open `/join`, create an account, complete onboarding (two
   photos), and confirm a `profiles` row exists.
2. Open `/app/discover` with a second account to confirm discovery and mutual likes
   produce a match.
3. Send a message and confirm a second browser receives it via Realtime.
4. Insert a photo upload and confirm it lands in `photos` as `pending` and appears
   in `/admin/photos` (or auto-moderates if Sightengine is configured).
5. Run `/api/cron/housekeeping` with
   `Authorization: Bearer $CRON_SECRET` and confirm it returns `{ ok: true }`.

---

## 8. Common problems

- **`relation "public_profiles" does not exist`** — the RLS/views migration hasn't
  run. Apply `20261208000003_rls.sql`.
- **Realtime events never arrive** — the table isn't in the publication, RLS blocks
  the row, or `replica identity` isn't `full` for updates.
- **Members can't update their profile** — `guard_profile_change()` blocks protected
  columns; protected writes must go through the server with the service role.
- **Storage upload fails with 403** — buckets are private; use the server upload
  route, not a direct browser upload.
- **Phone OTP never arrives** — no SMS provider is configured in Supabase Auth.
