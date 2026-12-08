import { jsonOk, handleApiError, readJson, ApiError, getClientIp } from "@/lib/api";
import { contactSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { sendEmail, escapeHtml } from "@/lib/email";
import { isResendConfigured, isTurnstileConfigured, serverEnv } from "@/lib/server/env";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = await rateLimit(`contact:${ip}`, 5, 3600);
    if (!limit.success) {
      throw new ApiError("You have sent several messages. Please wait a little before trying again.", 429);
    }

    const body = (await readJson(request)) as Record<string, unknown>;
    const payload = contactSchema.parse(body);

    if (isTurnstileConfigured()) {
      const token = typeof body["cf-turnstile-response"] === "string" ? (body["cf-turnstile-response"] as string) : "";
      if (!token) throw new ApiError("Complete the human check and try again.", 422);
      const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret: serverEnv.turnstileSecret, response: token }),
        cache: "no-store",
      });
      const result = (await response.json().catch(() => ({}))) as { success?: boolean };
      if (!result.success) throw new ApiError("The human check failed. Please try again.", 422);
    }

    const result = await sendEmail({
      to: serverEnv.supportEmail,
      replyTo: payload.email,
      subject: `[Contact] ${payload.subject}`,
      html: `<h1>New contact message</h1>
        <p><strong>Name:</strong> ${escapeHtml(payload.name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(payload.email)}</p>
        <p><strong>Subject:</strong> ${escapeHtml(payload.subject)}</p>
        <p style="white-space:pre-wrap">${escapeHtml(payload.message)}</p>`,
      text: `${payload.name} <${payload.email}>\n${payload.subject}\n\n${payload.message}`,
      tags: ["contact"],
    });

    return jsonOk({
      delivered: result.sent,
      support_email: serverEnv.supportEmail,
      note: result.sent
        ? "Your message has been sent to the support inbox."
        : isResendConfigured()
          ? "The email provider rejected the message. Please email support directly."
          : "Email delivery is not configured on this deployment. Please email support directly.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
