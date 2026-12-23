import "server-only";
import { serverEnv, isResendConfigured } from "@/lib/server/env";

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  tags?: string[];
}

interface EmailResult {
  sent: boolean;
  id?: string;
  reason?: string;
}

/**
 * Transactional email through Resend. When RESEND_API_KEY is absent the message
 * is logged in development and skipped in production — it never pretends to
 * have been delivered.
 */
export async function sendEmail(message: EmailMessage): Promise<EmailResult> {
  if (!isResendConfigured()) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[email] skipped (RESEND_API_KEY not configured)", {
        to: message.to,
        subject: message.subject,
      });
    }
    return { sent: false, reason: "not_configured" };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serverEnv.resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: serverEnv.emailFrom,
        to: [message.to],
        subject: message.subject,
        html: message.html,
        text: message.text,
        reply_to: message.replyTo ?? serverEnv.supportEmail,
        tags: message.tags?.map((name) => ({ name: "type", value: name })),
      }),
      cache: "no-store",
    });

    const body = (await response.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!response.ok) {
      console.error("[email] resend rejected message", body.message);
      return { sent: false, reason: body.message };
    }
    return { sent: true, id: body.id };
  } catch (error) {
    console.error("[email] send failed", error);
    return { sent: false, reason: "network" };
  }
}

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function emailLayout({
  title,
  intro,
  bodyHtml,
  ctaLabel,
  ctaUrl,
  footerNote,
}: {
  title: string;
  intro: string;
  bodyHtml?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footerNote?: string;
}) {
  return `<!doctype html>
<html lang="en">
  <body style="margin:0;background:#0b0b10;font-family:Helvetica,Arial,sans-serif;color:#ffffff;">
    <div style="max-width:560px;margin:0 auto;padding:36px 22px;">
      <p style="font-size:13px;letter-spacing:0.24em;text-transform:uppercase;color:#ff5c9e;margin:0 0 22px;">Abuja Connect Spot</p>
      <div style="background:#14141c;border:1px solid rgba(255,255,255,0.08);border-radius:20px;padding:28px;">
        <h1 style="font-size:24px;line-height:1.25;margin:0 0 14px;color:#ffffff;">${escapeHtml(title)}</h1>
        <p style="font-size:15px;line-height:1.7;color:#cfcfdb;margin:0 0 18px;">${escapeHtml(intro)}</p>
        ${bodyHtml ?? ""}
        ${
          ctaLabel && ctaUrl
            ? `<p style="margin:26px 0 4px;"><a href="${encodeURI(ctaUrl)}" style="display:inline-block;background:#ff5c9e;color:#1a0710;font-weight:700;text-decoration:none;padding:13px 22px;border-radius:999px;">${escapeHtml(ctaLabel)}</a></p>`
            : ""
        }
      </div>
      <p style="font-size:12px;line-height:1.7;color:#8f8fa1;margin:20px 2px 0;">
        ${footerNote ? `${escapeHtml(footerNote)}<br/>` : ""}
        Abuja Connect Spot · Abuja, Nigeria · 18+ only<br/>
        Need help? Reply to this email or contact ${escapeHtml(serverEnv.supportEmail)}.
      </p>
    </div>
  </body>
</html>`;
}

export async function sendWelcomeEmail(to: string, name: string) {
  return sendEmail({
    to,
    subject: "Welcome to Abuja Connect Spot",
    html: emailLayout({
      title: `Welcome, ${name}`,
      intro:
        "Your account is ready. Complete your profile, add a few clear photos and verify your selfie to start meeting people across Abuja.",
      ctaLabel: "Complete your profile",
      ctaUrl: `${serverEnv.siteUrl}/app/onboarding`,
      footerNote: "You are receiving this because you created an Abuja Connect Spot account.",
    }),
    tags: ["welcome"],
  });
}

export async function sendSubscriptionReceiptEmail({
  to,
  name,
  amountDisplay,
  periodEnd,
}: {
  to: string;
  name: string;
  amountDisplay: string;
  periodEnd: string;
}) {
  return sendEmail({
    to,
    subject: "Your Abuja Connect Spot membership is active",
    html: emailLayout({
      title: "Membership confirmed",
      intro: `Thanks ${name} — your payment of ${amountDisplay} was received and your membership is active until ${periodEnd}.`,
      bodyHtml: `<p style="font-size:13px;line-height:1.7;color:#8f8fa1;">You can cancel any time from Billing. Your access continues until the end of the paid period.</p>`,
      ctaLabel: "Open Billing",
      ctaUrl: `${serverEnv.siteUrl}/app/billing`,
      footerNote: "This receipt is for your records. Card details never reach our servers.",
    }),
    tags: ["billing"],
  });
}

export async function sendMatchEmail(to: string, name: string, matchName: string) {
  return sendEmail({
    to,
    subject: `You matched with ${matchName}`,
    html: emailLayout({
      title: "A new match",
      intro: `${name}, you and ${matchName} liked each other. Start with something you have in common — a shared interest is always a good opening.`,
      ctaLabel: "Open your matches",
      ctaUrl: `${serverEnv.siteUrl}/app/matches`,
    }),
    tags: ["match"],
  });
}

export async function sendVerificationEmail(
  to: string,
  outcome: "approved" | "rejected" | "revoked",
  reason?: string | null,
) {
  const approved = outcome === "approved";
  const revoked = outcome === "revoked";
  return sendEmail({
    to,
    subject: approved
      ? "Your profile is verified"
      : revoked
        ? "Your verification badge was removed"
        : "About your verification request",
    html: emailLayout({
      title: approved
        ? "You're verified"
        : revoked
          ? "Verification badge removed"
          : "We could not verify this request",
      intro: approved
        ? "Your selfie verification was approved. Your verified badge now appears on your profile."
        : revoked
          ? `Your selfie verification badge was removed by our moderation team.${reason ? ` Reason: ${reason}` : ""} If you believe this was a mistake, you can submit a new verification request.`
          : `We could not approve your last verification request.${reason ? ` Reason: ${reason}` : " This can happen when the selfie does not match your photos or the pose prompt is unclear."} You can try again from your account.`,
      ctaLabel: "Open verification",
      ctaUrl: `${serverEnv.siteUrl}/app/verification`,
    }),
    tags: ["verification"],
  });
}

export async function sendAdminReportEmail({
  to,
  subject,
  message,
}: {
  to: string;
  subject: string;
  message: string;
}) {
  return sendEmail({
    to,
    subject,
    html: emailLayout({
      title: subject,
      intro: message,
      ctaLabel: "Open admin queue",
      ctaUrl: `${serverEnv.siteUrl}/admin`,
    }),
    tags: ["moderation"],
  });
}
