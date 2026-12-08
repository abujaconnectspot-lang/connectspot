import { requireApiSubscriber, jsonOk, handleApiError, ApiError } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireApiSubscriber();
    const { id } = await params;
    if (!/^[0-9a-f-]{36}$/i.test(id)) throw new ApiError("Invalid conversation id.", 400);

    const session = await requireApiSubscriber();
    const { error } = await session.supabase.rpc("mark_match_read", { p_match_id: id });
    if (error) throw new ApiError("Could not mark that conversation as read.", 500, error.message);
    return jsonOk({ read: true });
  } catch (error) {
    return handleApiError(error);
  }
}
