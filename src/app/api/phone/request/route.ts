import { getApiSession, jsonOk, handleApiError, readJson, ApiError } from "@/lib/api";
import { phoneRequestSchema } from "@/lib/validation";
import { normalizeNigerianPhone } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const session = await getApiSession();
    const { phone } = phoneRequestSchema.parse(await readJson(request));
    const normalized = normalizeNigerianPhone(phone);

    const { error } = await session.supabase.auth.updateUser({ phone: normalized });
    if (error) {
      throw new ApiError(
        error.message ||
          "We could not send a code. Phone verification must be enabled in your Supabase Auth settings.",
        502,
      );
    }

    return jsonOk({
      sent: true,
      phone: normalized,
      hint: "Enter the 6-digit code sent to your phone. If no code arrives, confirm that an SMS provider is connected to Supabase Auth.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
