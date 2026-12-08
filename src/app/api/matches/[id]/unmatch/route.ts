import { requireApiSubscriber, jsonOk, handleApiError, ApiError } from "@/lib/api";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireApiSubscriber();
    const { id } = await params;

    const { data: match } = await session.supabase
      .from("matches")
      .select("id, user_a, user_b, status")
      .eq("id", id)
      .maybeSingle();
    if (!match) throw new ApiError("Conversation not found.", 404);
    if (match.user_a !== session.user.id && match.user_b !== session.user.id) {
      throw new ApiError("You are not part of this conversation.", 403);
    }

    const admin = createSupabaseAdminClient();
    const { error } = await admin
      .from("matches")
      .update({
        status: "unmatched",
        unmatched_at: new Date().toISOString(),
        unmatched_by: session.user.id,
      })
      .eq("id", id);
    if (error) throw new ApiError("Could not close that conversation.", 500, error.message);

    return jsonOk({ unmatched: true });
  } catch (error) {
    return handleApiError(error);
  }
}
