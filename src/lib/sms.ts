import "server-only";
import { serverEnv } from "@/lib/server/env";

/** Minimal server-side SMS sender for phone OTP. No credentials are logged. */
export async function sendSms(to: string, message: string): Promise<{ sent: boolean }> {
  const provider = serverEnv.smsProvider.trim().toLowerCase();
  if (!provider || provider === "none") {
    if (process.env.NODE_ENV !== "production") {
      console.info("[sms] skipped (SMS_PROVIDER not configured)", { to });
    }
    return { sent: false };
  }

  if (!serverEnv.smsApiKey) return { sent: false };

  try {
    if (provider === "termii") {
      const response = await fetch("https://api.ng.termii.com/api/sms/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_key: serverEnv.smsApiKey,
          to,
          from: serverEnv.smsSenderId,
          sms: message,
          type: "plain",
          channel: "generic",
        }),
        cache: "no-store",
      });
      return { sent: response.ok };
    }

    if (serverEnv.smsApiUrl) {
      const response = await fetch(serverEnv.smsApiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${serverEnv.smsApiKey}`,
        },
        body: JSON.stringify({ to, message, sender: serverEnv.smsSenderId }),
        cache: "no-store",
      });
      return { sent: response.ok };
    }

    return { sent: false };
  } catch (error) {
    console.error("[sms] send failed", error);
    return { sent: false };
  }
}
