# Email setup

Abuja Connect Spot sends transactional email through [Resend](https://resend.com).
Email is optional: when `RESEND_API_KEY` is absent, messages are logged in
development and skipped in production — the app never pretends an email was
delivered.

Relevant code: `src/lib/email.ts`.

---

## 1. Create a Resend account and API key

1. Sign up at <https://resend.com>.
2. Add and verify your sending domain under **Domains** (see below).
3. Create an API key under **API Keys**. Use a **sending-only** key with the
   smallest scope that works.

Set it in `.env.local` (and in Vercel for production):

```bash
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxx
EMAIL_FROM="Abuja Connect Spot <hello@your-domain.com>"
SUPPORT_EMAIL=support@your-domain.com
```

`EMAIL_FROM` must use a domain you have verified in Resend. `SUPPORT_EMAIL` is used
as the reply-to and in the email footer, and is also where contact-form messages
are routed.

---

## 2. Verify a sending domain (required for production)

You cannot reliably send from `gmail.com`/`yahoo.com` addresses. Verify a domain
you control:

1. In Resend, **Domains → Add Domain**, enter e.g. `abujaconnectspot.com`.
2. Add the DNS records Resend shows (SPF, DKIM, and typically a DMARC record) at
   your DNS provider.
3. Wait for verification (usually minutes, can take longer with DNS propagation).
4. Set `EMAIL_FROM` to an address on that domain, e.g.
   `Abuja Connect Spot <hello@abujaconnectspot.com>`.

For staging, `onboarding@resend.dev` works for testing but is rate-limited and
should not be used for real members.

### Deliverability checklist

- **SPF** — authorises Resend to send for your domain.
- **DKIM** — signs messages so receivers can verify authenticity.
- **DMARC** — start with `p=none` and a reporting address, then tighten to
  `quarantine`/`reject` once you've watched reports for a while.
- Keep the From name and address consistent with your brand.
- Never send marketing email from this transactional setup without a separate
  unsubscribe/consent flow.

---

## 3. Email flows in this app

| Email | Trigger | Function |
| --- | --- | --- |
| Welcome | New account created | `sendWelcomeEmail` |
| Subscription receipt | Payment verified (webhook / verify) | `sendSubscriptionReceiptEmail` |
| New match | Mutual like creates a match | `sendMatchEmail` |
| Verification result | Admin approves/rejects a selfie | `sendVerificationEmail` |
| Admin/moderation notice | Report or queue events | `sendAdminReportEmail` |

All emails use the shared `emailLayout()` for consistent styling and include a
plain-text `reply_to` of `SUPPORT_EMAIL`. Add new emails as functions in
`src/lib/email.ts` and tag them so delivery can be filtered in Resend.

---

## 4. Local development

Without a key:

```bash
# RESEND_API_KEY is empty
```

`sendEmail()` logs the recipient and subject and returns
`{ sent: false, reason: "not_configured" }`. To actually deliver in local dev, set
`RESEND_API_KEY` and use a verified domain (or Resend's test sender). To inspect
Supabase's own auth emails locally, use the local SMTP catcher from
`supabase start` (Mailpit at <http://127.0.0.1:54324>).

> Note: Supabase Auth's own emails (confirmation, password reset) are sent by
> Supabase, not Resend, unless you configure a custom SMTP server in the Supabase
> dashboard. Configure that separately if you want branded auth emails.

---

## 5. Testing deliverability

1. Send a real sign-up through `/join` with a mailbox you control.
2. Confirm the welcome email arrives in the inbox (not spam).
3. Check the Resend dashboard **Logs** for the delivery status and any bounces.
4. Run a check at <https://www.mail-tester.com> for SPF/DKIM/DMARC and content
   score.
5. Trigger a password reset and confirm Supabase's reset email links back to
   `/reset-password` on the correct origin.

---

## 6. Operational notes

- **Bounces and complaints:** Resend surfaces these. Remove hard-bounced addresses
  from any future sends; the app currently sends only transactional mail.
- **Secrets:** `RESEND_API_KEY` is server-only. Never prefix it with
  `NEXT_PUBLIC_`.
- **Rendering:** Emails are built as HTML strings with escaped user values
  (`escapeHtml`). If you add user-supplied content to an email, escape it.
- **No marketing without consent:** The app records marketing consent separately;
  do not repurpose transactional sends as marketing.
