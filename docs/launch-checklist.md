# Launch checklist

Work top to bottom. Nothing here should be skipped for a public launch. Items that
require a human decision are marked **(decision)**; items requiring a lawyer are
marked **(legal)**.

---

## 1. Product & content integrity

- [ ] No fabricated member counts, testimonials, success stories, ratings or fake
      profiles anywhere in the UI or seed data.
- [ ] `/success-stories` shows the honest empty state until a real, consented story
      is published.
- [ ] Editorial `/stories` content reviewed for accuracy (it's advice, not
      testimonials).
- [ ] Pricing copy matches the live Paystack amounts (₦20,000/month and
      ₦55,000/3 months) and states renewal + cancellation terms.
- [ ] Multi-month plans are enabled only after the live Paystack 3-month plan is
      created and its code is set in `PAYSTACK_PLAN_CODE_QUARTERLY`
      (`multiMonthPlans` flag).
- [ ] Empty states are helpful and honest on every member/admin screen.
- [ ] All member-facing copy is reviewed for Nigerian English, tone and spelling.

## 2. Legal & compliance **(legal)**

- [ ] `/terms`, `/privacy`, `/community-guidelines`, `/refund-policy` reviewed and
      approved by a qualified Nigerian lawyer.
- [ ] NDPA 2023 obligations reflected: lawful basis, data subject rights, retention
      periods, breach process, data-protection contact.
- [ ] Privacy policy accurately describes: what is collected, approximate location
      handling, storage/re-encoding of photos, payment processing via Paystack,
      analytics, and the 30-day hard-delete window.
- [ ] Refund policy matches what support will actually do.
- [ ] Age policy (18+) and the age gate are legally sufficient.
- [ ] Consent capture for success stories is documented and stored
      (`consent_reference` required to publish).
- [ ] Business/legal entity name, address and support contact are correct in
      `.env` (`LEGAL_ENTITY_NAME`, `SUPPORT_EMAIL`, `SUPPORT_PHONE`).
- [ ] No bank account details are hardcoded; payments go through Paystack only.
- [ ] Remove or replace every "template for legal review" placeholder only **after**
      approval — keep the notice until then.

## 3. Infrastructure & configuration

- [ ] Production Supabase project created; all migrations applied
      (`supabase db push`).
- [ ] `public_profiles` / `public_photos` views exist and expose only safe fields.
- [ ] RLS enabled and verified on every table; spot-check as a normal member.
- [ ] Storage buckets are **private** (`profile-photos`, `chat-images`,
      `verification`).
- [ ] Realtime publication includes `messages`, `matches`, `notifications`.
- [ ] Seed/demo content loaded (areas, plans, settings, FAQs, editorial stories).
- [ ] `NEXT_PUBLIC_SITE_URL` set to the production origin.
- [ ] All secrets set in Vercel (never committed): Supabase service role, Paystack
      secret, Resend, moderation, VAPID, `CRON_SECRET`.
- [ ] `SUPABASE_SERVICE_ROLE_KEY` is **not** prefixed with `NEXT_PUBLIC_`.

## 4. Auth & phone

- [ ] Email/password enabled; Site URL and redirect allow-list set for the
      production origin (`/auth/callback`, `/reset-password`).
- [ ] Password policy raised for production (email confirmations as desired).
- [ ] SMS provider configured in Supabase Auth for `+234`, `+1`, `+44`, `+33`
      phone OTP, and a real OTP received end-to-end.
- [ ] At least one admin account promoted (`profiles.role = 'admin'`) and tested.
- [ ] Suspended/banned users are blocked at access checks.

## 5. Payments

- [ ] Paystack live keys configured (`PAYSTACK_PUBLIC_KEY`, `PAYSTACK_SECRET_KEY`).
- [ ] `PAYSTACK_PLAN_CODE_MONTHLY` matches the live plan/amount.
- [ ] Webhook URL set in Paystack:
      `https://<your-domain>/api/paystack/webhook`.
- [ ] Webhook signature verification (HMAC SHA512) confirmed with a real test event.
- [ ] Idempotency confirmed: replaying a webhook does not double-credit a period.
- [ ] Successful payment activates access; failed payment leaves access unchanged.
- [ ] Cancel-at-period-end works and access continues until period end.
- [ ] 3-day grace window behaves correctly for `past_due`.
- [ ] Receipt email received after a successful payment.
- [ ] Refund/cancellation path tested.

## 6. Email & push

- [ ] Resend domain verified (SPF, DKIM, DMARC); `EMAIL_FROM` on that domain.
- [ ] Welcome, receipt, match and verification emails tested end-to-end.
- [ ] VAPID keys generated; web push subscribe + delivery tested on desktop and
      mobile.
- [ ] Service worker (`public/sw.js`) loads and a test push opens the right page.

## 7. Safety & moderation

- [ ] Report → moderation queue → resolve/dismiss flow tested.
- [ ] Block and unmatch take effect immediately and hide content.
- [ ] Photo moderation: `MODERATION_PROVIDER` set (or manual review expected);
      pending photos never appear publicly.
- [ ] Verification queue reviewed by a moderator; approved badge appears.
- [ ] Admin cannot publish a success story without `consent_reference`.
- [ ] Rate limits active on messages, likes, reports and auth-adjacent endpoints.
- [ ] Account export and soft-delete tested; cron hard-deletes after the window.
- [ ] `CRON_SECRET` set; `/api/cron/housekeeping` returns 401 without it and
      `{ ok: true }` with it.
- [ ] Audit log records admin actions and cron runs.

## 8. Security

- [ ] CSP nonce applied; no `unsafe-inline` script fallback in production.
- [ ] Security headers present (HSTS, X-Frame-Options, nosniff, Referrer-Policy,
      Permissions-Policy).
- [ ] `/api/*` responses are `no-store`.
- [ ] Rate limiter configured (Upstash optional but recommended for multi-instance).
- [ ] No secrets in client bundles (`NEXT_PUBLIC_*` audited).
- [ ] Uploads re-encoded and EXIF-stripped; MIME/size limits enforced.
- [ ] Signed URL lifetimes are short.
- [ ] `npm audit` triaged; no unaddressed high/critical in production deps.
- [ ] Error monitoring (Sentry) connected if desired; errors don't leak secrets.

## 9. Quality gates

- [ ] `npm run typecheck` passes.
- [ ] `npm test` passes.
- [ ] `npm run test:e2e` passes (Chromium installed).
- [ ] `npm run build` passes locally.
- [ ] Vercel preview deploy reviewed on desktop and mobile widths.
- [ ] Lighthouse: check accessibility, best practices and SEO on `/`, `/pricing`,
      `/join`.
- [ ] Keyboard navigation, focus states, reduced-motion and contrast checked.
- [ ] Age gate and cookie banner behave and can be dismissed.
- [ ] 404 and error pages render correctly.
- [ ] `sitemap.xml` and `robots.txt` served; canonical URLs correct.
- [ ] Open Graph/Twitter cards render (test with a link preview tool).

## 10. Analytics & monitoring

- [ ] Vercel Analytics (or Plausible) enabled and consent-aware.
- [ ] No PII sent to analytics.
- [ ] Uptime/error alerting configured.
- [ ] Database backups enabled and a restore has been tested.
- [ ] Log review process for payments, auth and moderation agreed.

## 11. Launch day

- [ ] DNS and TLS for the production domain.
- [ ] Environment variables verified in Vercel (Production scope).
- [ ] Cron scheduled (`/api/cron/housekeeping`, daily at 02:00 UTC) and observed once.
- [ ] Paystack in **live** mode and webhook confirmed from the live domain.
- [ ] A real end-to-end run: sign up → onboard → subscribe → match → chat →
      video → report → account delete (on a test account).
- [ ] Support inbox monitored; auto-reply/expectations set.
- [ ] A rollback plan: how to disable signups, pause billing, or take the site to
      a maintenance page.

## 12. Immediately after launch

- [ ] Watch error logs and Paystack webhook deliveries for the first few hours.
- [ ] Confirm no moderation backlog spikes go unnoticed.
- [ ] Confirm emails are landing (not spam) at real volumes.
- [ ] Re-check the honest empty states — replace with real content only as it
      genuinely exists.
- [ ] Record any launch deviations in `DECISIONS.md`.
