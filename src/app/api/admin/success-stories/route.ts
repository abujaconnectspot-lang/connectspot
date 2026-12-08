import { requireApiAdmin, jsonOk, handleApiError, readJson, ApiError, getClientIp } from "@/lib/api";
import { successStorySchema } from "@/lib/validation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { logAudit } from "@/lib/audit";
import { z } from "zod";

export const dynamic = "force-dynamic";

const updateSchema = successStorySchema.extend({ id: z.string().uuid().optional() });
const deleteSchema = z.object({ id: z.string().uuid() });

export async function POST(request: Request) {
  try {
    const session = await requireApiAdmin();
    const payload = updateSchema.parse(await readJson(request));
    const admin = createSupabaseAdminClient();

    if (payload.published && !payload.consent_reference.trim()) {
      throw new ApiError("Published success stories need a recorded consent reference.", 422);
    }

    const row = {
      couple_names: payload.couple_names,
      story: payload.story,
      area: payload.area?.trim() || null,
      consent_confirmed: Boolean(payload.consent_reference.trim()),
      consent_reference: payload.consent_reference,
      published: payload.published,
    };

    let id = payload.id ?? null;
    if (id) {
      const { error } = await admin.from("success_stories").update(row).eq("id", id);
      if (error) throw new ApiError("Could not save that success story.", 500, error.message);
    } else {
      const { data, error } = await admin
        .from("success_stories")
        .insert(row)
        .select("id")
        .single();
      if (error) throw new ApiError("Could not create that success story.", 500, error.message);
      id = data.id as string;
    }

    await logAudit({
      actorId: session.user.id,
      action: `success_story.${payload.id ? "updated" : "created"}`,
      targetType: "success_story",
      targetId: id,
      metadata: { published: payload.published },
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
    const { error } = await admin.from("success_stories").delete().eq("id", id);
    if (error) throw new ApiError("Could not delete that success story.", 500, error.message);

    await logAudit({
      actorId: session.user.id,
      action: "success_story.deleted",
      targetType: "success_story",
      targetId: id,
      ipAddress: getClientIp(request),
    });
    return jsonOk({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
