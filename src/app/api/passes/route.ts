import { requireApiSubscriber, jsonOk, handleApiError, readJson, ApiError } from "@/lib/api";
import { z } from "zod";

export const dynamic = "force-dynamic";

const schema = z.object({ target_user_id: z.string().uuid() });

export async function POST(request: Request) {
  try {
    const session = await requireApiSubscriber();
    const { target_user_id } = schema.parse(await readJson(request));
    if (target_user_id === session.user.id) throw new ApiError("That is your own profile.", 422);

    const { error } = await session.supabase.from("passes").insert({
      passer_id: session.user.id,
      passed_id: target_user_id,
    });
    if (error && error.code !== "23505") {
      throw new ApiError("Could not save that pass.", 500, error.message);
    }

    // A pass removes an outstanding like so the pair can surface again later
    // only if the member explicitly revisits the profile.
    await session.supabase
      .from("likes")
      .delete()
      .eq("liker_id", session.user.id)
      .eq("likee_id", target_user_id);

    return jsonOk({ passed: true });
  } catch (error) {
    return handleApiError(error);
  }
}
