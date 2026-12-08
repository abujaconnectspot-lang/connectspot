import { getApiSession, jsonOk, handleApiError, readJson, ApiError } from "@/lib/api";
import { phoneVerifySchema } from "@/lib/validation";
import { normalizeNigerianPhone } from "@/lib/utils";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const session = await getApiSession();
    const { phone, token } = phoneVerifySchema.parse(await readJson(request));
    const normalized = normalizeNigerianPhone(phone);

    const { data, error } = await session.supabase.auth.verifyOtp({
      phone: normalized,
      token,
      type: "phone_change",
    });
    if (error || !data.user) {
      throw new ApiError(error?.message || "That code is invalid or has expired.", 422);
    }

    const admin = createSupabaseAdminClient();
    const { error: updateError } = await admin
      .from("profiles")
      .update({ phone: normalized, verified_phone: true })
      .eq("id", session.user.id);
    if (updateError) {
      if (updateError.code === "23505") {
        throw new ApiError("That phone number is already linked to another account.", 409);
      }
      throw new ApiError("Phone verified, but we could not save it to your profile.", 500, updateError.message);
    }

    return jsonOk({ verified: true, phone: normalized });
  } catch (error) {
    return handleApiError(error);
  }
}
