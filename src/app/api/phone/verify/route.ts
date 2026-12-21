import { getApiSession, jsonOk, handleApiError, readJson, ApiError } from "@/lib/api";
import { phoneVerifySchema } from "@/lib/validation";
import { normalizePhone } from "@/lib/utils";
import { verifyPhoneOtp } from "@/lib/auth/account";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const session = await getApiSession();
    const { phone, token } = phoneVerifySchema.parse(await readJson(request));
    const normalized = normalizePhone(phone);

    let verified = false;
    try {
      verified = await verifyPhoneOtp(session.user.id, normalized, token);
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code === "23505") {
        throw new ApiError("That phone number is already linked to another account.", 409);
      }
      throw error;
    }

    if (!verified) {
      throw new ApiError("That code is invalid or has expired.", 422);
    }

    return jsonOk({ verified: true, phone: normalized });
  } catch (error) {
    return handleApiError(error);
  }
}
