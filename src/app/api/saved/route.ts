import { requireApiSubscriber, jsonOk, handleApiError, readJson, ApiError } from "@/lib/api";
import { z } from "zod";

export const dynamic = "force-dynamic";

const schema = z.object({ target_user_id: z.string().uuid() });

export async function POST(request: Request) {
  try {
    const session = await requireApiSubscriber();
    const { target_user_id } = schema.parse(await readJson(request));
    if (target_user_id === session.user.id) throw new ApiError("You cannot save your own profile.", 422);

    const { error } = await session.supabase.from("saved_profiles").insert({
      user_id: session.user.id,
      target_user_id,
    });
    if (error && error.code !== "23505") {
      throw new ApiError("Could not save that profile.", 500, error.message);
    }
    return jsonOk({ saved: true });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await requireApiSubscriber();
    const { target_user_id } = schema.parse(await readJson(request));
    const { error } = await session.supabase
      .from("saved_profiles")
      .delete()
      .eq("user_id", session.user.id)
      .eq("target_user_id", target_user_id);
    if (error) throw new ApiError("Could not remove that saved profile.", 500, error.message);
    return jsonOk({ saved: false });
  } catch (error) {
    return handleApiError(error);
  }
}
