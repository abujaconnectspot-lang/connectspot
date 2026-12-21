# Walkthrough script

A guided tour of Abuja Connect Spot for demos, QA and onboarding. It has two parts: a
**public tour** that works with no backend configured, and a **full member tour**
that needs a configured staging environment and two test accounts.

> Audience note: emphasize up front that success stories and member counts are only
> shown when they are real. This is a deliberate trust position, not an unfinished
> feature.

---

## Part A — Public tour (no configuration required)

Works with `npm run dev` and an empty `.env.local`.

1. **Landing page (`/`).**
   - Age gate appears first; confirm 18+. Point out that the site does not show
     invented member numbers or fake testimonials.
   - Hero: "Real people. Real conversations.." Scroll through how-it-works, features,
     neighbourhoods, pricing, safety.
   - The success-stories section is hidden until real consented stories exist.

2. **How it works (`/how-it-works`).** Walk the four steps: join securely, build a
   profile, get verified, match and meet.

3. **Matches (`/matches`).** Explain neighbourhood-level discovery and that exact
   location is never shown.

4. **Safety (`/safety`).** Cover verification, reporting, blocking, first-date
   safety and scam guidance.

5. **Pricing (`/pricing`).** One clear price (₦20,000/month), renewal and
   cancellation terms, Paystack-secured checkout. No boosts, credit packs or ads.

6. **Stories (`/stories`).** Editorial guides, explicitly not testimonials. Open
   "First dates in Abuja that actually feel safe".

7. **Success stories (`/success-stories`).** Show the honest empty state: stories
   are published only with written consent.

8. **Legal (`/terms`, `/privacy`, `/community-guidelines`, `/refund-policy`).**
   Point out the "Template for legal review" notice and explain it will be removed
   after a Nigerian lawyer approves the documents.

9. **Auth (`/join`, `/login`).** Show the 18+ confirmation and consent capture.

10. **Configuration guidance.** Visit `/app` and `/admin` with no backend. Show the
    "Backend connection needed" screen — the app explains what to connect instead of
    crashing.

---

## Part B — Full member tour (configured staging)

Requires Supabase, Paystack test keys and (optionally) a video provider. Prepare
**Account A** and **Account B** in two browsers or one normal + one private window.

### Setup

- `A` and `B` are both onboarded with at least two photos each.
- `A` has an active test subscription; `B` has one too (or upgrade on screen).
- If you want to demonstrate the verification queue, keep one account unverified.
- Have an admin account ready for the moderation segment.

### Script

1. **Sign up (Account A).**
   - `/join` → confirm 18+, accept terms, create account.
   - Onboarding: display name, date of birth (18+ enforced), gender, looking-for,
     area, intent, religion/education (optional), interests, bio, two photos.
   - Photos enter moderation as pending; show that pending photos don't appear
     publicly.

2. **Subscribe (Account A).**
   - `/app/billing` → choose the monthly plan → Paystack test checkout → return.
   - Show the receipt email (if Resend configured) and that access is now active.
   - Point out that the webhook, not the browser, is what activates access.

3. **Discovery (Account A).**
   - `/app/discover` → adjust filters (age, area, intent, verified-only, distance).
   - Show that distance is a band, not a coordinate.
   - Like `B`; pass on another profile to show both actions.

4. **Match (Accounts A and B).**
   - As `B`, like `A` back.
   - Both see the match appear; demonstrate the inbox badge and realtime update.

5. **Chat (Accounts A and B).**
   - Open the match, send messages both ways; show realtime delivery.
   - Send an image (if configured) and show read receipts.

6. **Video date (optional).**
   - Schedule/accept a video date.
   - If `VIDEO_PROVIDER=mock`, show that the UI says the provider isn't configured
     and returns no room URL — it doesn't fake a call.
   - If Daily is configured, join and confirm both sides connect.

7. **Safety tools (Account A).**
   - Report a profile (choose a reason, add detail) and show the moderation
     acknowledgement.
   - Block and unmatch; show the content is hidden immediately.

8. **Verification (Account A).**
   - `/app/verification` → take the selfie with the pose prompt.
   - As **admin**, open `/admin/verifications`, approve it.
   - Review the approval email and the verified badge on the profile.

9. **Admin tour (Admin).**
   - `/admin` dashboard: real metrics only.
   - `/admin/reports`: review and resolve the report from step 7.
   - `/admin/photos`: approve pending photos.
   - `/admin/users`: suspend/reinstate a test user (and note the audit entry).
   - `/admin/stories`: publish/edit an editorial guide.
   - `/admin/success-stories`: show that publishing requires a consent reference.
   - `/admin/faqs`, `/admin/settings`: edit reference content and feature flags.
   - `/admin/audit`: show the actions recorded.

10. **Privacy & account controls (Account A).**
    - `/app/settings`: notification preferences, visibility, incognito (if enabled).
    - Export account data; then delete the account and explain the 30-day hard-delete
      window and the housekeeping cron.

### Close

- Reiterate the trust position: verified people, honest content, clear pricing,
  real consent for stories, and privacy-preserving location.
- Note what's intentionally deferred (e.g. renewal reminder emails) so expectations
  are set.

---

## QA checklist (condensed)

- Age gate blocks and then allows entry.
- Sign-up enforces 18+ and records consent.
- Onboarding requires two photos; pending photos stay private.
- Subscription activates only after server-side verification/webhook.
- Discovery filters and distance bands behave; exact location never shown.
- Mutual likes create a match; realtime updates arrive in both tabs.
- Messages deliver, rate limits apply, images are moderated.
- Report/block/unmatch take effect immediately.
- Verification approval/rejection updates the badge and sends email.
- Admin actions write to the audit log.
- Account export works; soft-delete revokes access; cron hard-deletes later.
- Legal pages show the template notice.
- No-env mode shows configuration guidance on `/app` and `/admin`.
