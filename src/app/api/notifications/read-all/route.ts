import { getApiSession, jsonOk, handleApiError, ApiError } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const session = await getApiSession();
    const { error } = await session.supabase
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("user_id", session.user.id)
      .is("read_at", null);
    if (error) throw new ApiError("Could not update your notifications.", 500, error.message);
    return jsonOk({ read: true });
  } catch (error) {
    return handleApiError(error);
  }
}
