# Legal review guide

> **This document is not legal advice.** It exists to help a qualified Nigerian
> lawyer review the platform quickly and to make sure the code and the published
> policies stay consistent. The policies themselves are working templates.

The four legal pages — `/terms`, `/privacy`, `/community-guidelines`,
`/refund-policy` — each display a **"Template for legal review"** notice. Keep that
notice visible until a lawyer has approved the final text, then remove it in the
same change.

Relevant code:

- `src/app/(marketing)/terms/page.tsx` (13 sections)
- `src/app/(marketing)/privacy/page.tsx` (13 sections)
- `src/app/(marketing)/refund-policy/page.tsx` (9 sections)
- `src/app/(marketing)/community-guidelines/page.tsx` (11 sections)
- `src/components/marketing/legal.tsx` — the shared `LegalTemplateNotice` and
  `LegalSection` components.

---

## 1. What the lawyer needs to confirm

### Entity & contacts
- Correct **legal entity name**, registered address, and contact details. These are
  driven by `LEGAL_ENTITY_NAME`, `SUPPORT_EMAIL`, `SUPPORT_PHONE` and the brand
  constants; confirm they match the registered business.
- Governing law and dispute-resolution forum (currently Nigerian law / Nigerian
  courts — confirm).

### Eligibility & age
- The product is **18+**. Confirm the age gate, the sign-up date-of-birth check
  (`dobSchema`, `isAdult`) and the "no minors — ever" rule are sufficient.
- Confirm the consequence of a user misrepresenting their age and the takedown
  process.

### Membership & payments
- Price is **₦20,000/month**, recurring via Paystack. Confirm the description of
  billing, auto-renewal, cancellation, and the 3-day grace period for failed
  renewals matches what the product actually does.
- Confirm consumer-protection compliance for recurring charges (clear disclosure
  before checkout, easy cancellation, renewal reminders). **Note:** proactive
  renewal-reminder emails are not yet implemented — decide whether they are required
  before launch, and if so, add them.
- Confirm refund language in `/refund-policy` is enforceable and consistent with
  Paystack's processes and Nigerian consumer law.

### Privacy & data protection (NDPA 2023)
- Confirm lawful bases (contract, consent, legitimate interest) for each category in
  "What we collect".
- Confirm the accuracy of:
  - **Location handling** — only neighbourhood + approximate distance band is shown;
    exact coordinates are not displayed to other members.
  - **Photos** — stored in private buckets, re-encoded with EXIF/GPS stripped, served
    via short-lived signed URLs, and reviewed by humans/automated tools.
  - **Payments** — card details never reach the platform; Paystack processes them.
  - **Analytics** — consent-aware; no PII sent.
- Confirm **retention**: soft delete immediately, hard delete after
  `ACCOUNT_HARD_DELETE_DAYS = 30`.
- Confirm data-subject rights (access, correction, deletion, portability, objection,
  complaint) and the named data-protection contact / NDPC complaint route.
- Confirm the **breach-notification** process and timeline.
- Confirm the **international transfer** position (Supabase/Vercel/Resend/Paystack
  hosting locations) and any required safeguards.
- Confirm whether the platform is a **data controller**, processor, or both for
  different data, and that the policy says so.

### Content, consent & safety
- Confirm the licence the platform takes over user content is appropriately scoped
  (hosting, moderation, display) and does not overreach.
- Confirm **success-stories consent**: a story cannot be published without a stored
  `consent_reference`, and the consent wording is adequate and revocable.
- Confirm the moderation/enforcement section matches actual practice (reports,
  blocks, unmatch, suspension, ban) and doesn't over-promise.
- Confirm the safety/disclaimer language for in-person meetings is adequate.
- Confirm disclaimers and limitation-of-liability clauses are enforceable under
  Nigerian law (and don't try to exclude liability that cannot be excluded).

### Community guidelines
- Confirm the prohibited-conduct list (no minors, no scams/money requests, no
  harassment, no non-consensual images, respect privacy) is complete and enforceable.
- Confirm the reporting and enforcement descriptions match the moderation workflow.

---

## 2. Code-to-policy consistency checks

Use these to make sure the policy text is not describing something the product
doesn't do (or vice versa):

| Policy claim | Where it lives | Confirm |
| --- | --- | --- |
| 18+ only | `MIN_AGE`, age gate, `dobSchema`, `isAdult` | enforced client + server |
| Price ₦20,000/month | `PRICE_KOBO`, `pricing` page, plans seed | matches Paystack plan |
| 3-day grace | `GRACE_PERIOD_DAYS`, `isSubscriptionActive` | matches policy wording |
| Hard delete after 30 days | `ACCOUNT_HARD_DELETE_DAYS`, housekeeping cron | matches retention text |
| Exact location never shown | `public_profiles`, `distanceBand` | verified in views/RPC |
| Private photo storage | buckets in schema migration | all `public = false` |
| EXIF stripped | `processImage` (Sharp) | verified on upload |
| Consent required for stories | `success_stories.consent_reference` + admin publish | cannot publish without it |
| No fake content | seed files, content fallbacks | no fabricated members/testimonials |
| Marketing consent | `consents` table, notification preferences | separate from transactional |

If any row is out of sync, fix the **code** or the **policy** — never leave a
public claim that isn't true.

---

## 3. Placeholders to replace before publishing

Search the legal pages and `.env.example` for these and replace them:

- `[Your Company Name]` / `LEGAL_ENTITY_NAME` defaults.
- Registered address and company registration number (if required).
- Support email, phone and a physical/contact address.
- Data-protection contact / DPO details.
- Effective date and "last updated" date on each policy.
- Any bracketed `[…]` notes.

Also:

- Remove the **"Template for legal review"** notice from each page **only after**
  approval.
- Update `docs/launch-checklist.md` and this file to record the approval date,
  reviewer and version.

---

## 4. Sign-off record

Keep a record once approved (fill this in):

| Document | Version | Reviewer | Date approved | Notes |
| --- | --- | --- | --- | --- |
| Terms of Service | | | | |
| Privacy Policy | | | | |
| Community Guidelines | | | | |
| Refund Policy | | | | |

Until this table is filled in, treat every legal page as **unapproved** and do not
remove the template notice.
