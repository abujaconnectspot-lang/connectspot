import { getApiSession, jsonOk, handleApiError, readJson, ApiError } from "@/lib/api";
import { phoneRequestSchema } from "@/lib/validation";
import { normalizePhone } from "@/lib/utils";
import { requestPhoneOtp } from "@/lib/auth/account";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const session = await getApiSession();
    const { phone } = phoneRequestSchema.parse(await readJson(request));
    const normalized = normalizePhone(phone);

    const result = await requestPhoneOtp(session.user.id, normalized);

    return jsonOk({
      sent: result.sent,
      phone: normalized,
      hint: result.sent
        ? "Enter the 6-digit code sent to your phone."
        : "SMS delivery is not configured in this environment. Configure SMS_PROVIDER and SMS_API_KEY to send real codes.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("SMS delivery is not configured")) {
      return handleApiError(new ApiError(message, 503));
    }
    return handleApiError(error);
  }
}
