import { getApiSession, jsonOk, handleApiError, readJson, ApiError } from "@/lib/api";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { z } from "zod";

export const dynamic = "force-dynamic";

const schema = z.object({
  endpoint: z.string().url().max(1000),
  expirationTime: z.number().nullable().optional(),
  keys: z.object({
    p256dh: z.string().min(10).max(500),
    auth: z.string().min(4).max(200),
  }),
});

export async function POST(request: Request) {
  try {
    const session = await getApiSession();
    const payload = schema.parse(await readJson(request));
    const admin = createSupabaseAdminClient();

    // An endpoint is unique per browser. Re-registering the same browser under a
    // new account replaces the old owner rather than failing the insert.
    await admin.from("push_subscriptions").delete().eq("endpoint", payload.endpoint);
    const { error } = await admin.from("push_subscriptions").insert({
      user_id: session.user.id,
      endpoint: payload.endpoint,
      p256dh: payload.keys.p256dh,
      auth: payload.keys.auth,
      user_agent: request.headers.get("user-agent")?.slice(0, 400) ?? null,
    });
    if (error) throw new ApiError("Could not save that push subscription.", 500, error.message);

    return jsonOk({ subscribed: true });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getApiSession();
    const body = (await readJson(request).catch(() => ({}))) as { endpoint?: string };
    if (!body.endpoint) throw new ApiError("Missing endpoint.", 400);
    const admin = createSupabaseAdminClient();
    await admin
      .from("push_subscriptions")
      .delete()
      .eq("endpoint", body.endpoint)
      .eq("user_id", session.user.id);
    return jsonOk({ subscribed: false });
  } catch (error) {
    return handleApiError(error);
  }
}
