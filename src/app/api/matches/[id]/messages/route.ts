import { getApiSession, handleApiError, jsonError, jsonOk } from "@/lib/api";
import { signedUrl, STORAGE_BUCKETS } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getApiSession();
    const { id: matchId } = await params;

    const { data: match } = await session.supabase
      .from("matches")
      .select("id, user_a, user_b, status")
      .eq("id", matchId)
      .maybeSingle();

    if (!match || (match.user_a !== session.user.id && match.user_b !== session.user.id) || match.status !== "active") {
      return jsonError("Match not found.", 404);
    }

    const { data: rows } = await session.supabase
      .from("messages")
      .select("id, match_id, sender_id, body, image_path, message_type, moderation_status, read_at, created_at")
      .eq("match_id", matchId)
      .is("deleted_at", null)
      .order("created_at", { ascending: true })
      .limit(200);

    const messages = await Promise.all(
      (rows ?? []).map(async (row: Record<string, unknown>) => ({
        ...row,
        image_url: row.image_path
          ? await signedUrl(String(row.image_path), STORAGE_BUCKETS.chatImages, 60 * 30)
          : null,
      })),
    );

    return jsonOk({ messages });
  } catch (error) {
    return handleApiError(error);
  }
}
