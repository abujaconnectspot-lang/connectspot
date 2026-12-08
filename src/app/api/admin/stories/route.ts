import { requireApiAdmin, jsonOk, handleApiError, readJson, ApiError, getClientIp } from "@/lib/api";
import { storySchema } from "@/lib/validation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { logAudit } from "@/lib/audit";
import { z } from "zod";
import { sanitizeOptional } from "@/lib/validation";

export const dynamic = "force-dynamic";

const deleteSchema = z.object({ id: z.string().uuid() });

export async function POST(request: Request) {
  try {
    const session = await requireApiAdmin();
    const payload = storySchema.parse(await readJson(request));
    const admin = createSupabaseAdminClient();

    const row = {
      slug: payload.slug,
      title: payload.title,
      excerpt: payload.excerpt,
      content: payload.content,
      category: payload.category,
      author_name: payload.author_name,
      cover_gradient: sanitizeOptional(payload.cover_gradient, 120),
      status: payload.status,
      published_at:
        payload.status === "published" ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    };

    let id = payload.id ?? null;
    if (id) {
      const { data: existing } = await admin
        .from("stories")
        .select("published_at, status")
        .eq("id", id)
        .maybeSingle();
      if (!existing) throw new ApiError("Story not found.", 404);
      if (row.status === "published" && existing.published_at) row.published_at = existing.published_at;
      if (row.status !== "published") row.published_at = existing.published_at;
      const { error } = await admin.from("stories").update(row).eq("id", id);
      if (error) throw new ApiError("Could not save that story.", 500, error.message);
    } else {
      const { data, error } = await admin.from("stories").insert(row).select("id").single();
      if (error) {
        if (error.code === "23505") throw new ApiError("That slug is already in use.", 409);
        throw new ApiError("Could not create that story.", 500, error.message);
      }
      id = data.id as string;
    }

    await logAudit({
      actorId: session.user.id,
      action: `story.${payload.id ? "updated" : "created"}`,
      targetType: "story",
      targetId: id,
      metadata: { slug: payload.slug, status: payload.status },
      ipAddress: getClientIp(request),
    });

    return jsonOk({ id });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await requireApiAdmin();
    const { id } = deleteSchema.parse(await readJson(request));
    const admin = createSupabaseAdminClient();
    const { error } = await admin.from("stories").delete().eq("id", id);
    if (error) throw new ApiError("Could not delete that story.", 500, error.message);

    await logAudit({
      actorId: session.user.id,
      action: "story.deleted",
      targetType: "story",
      targetId: id,
      ipAddress: getClientIp(request),
    });
    return jsonOk({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
