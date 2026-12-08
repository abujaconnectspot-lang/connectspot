import { requireApiAdmin, jsonOk, handleApiError, readJson, ApiError, getClientIp } from "@/lib/api";
import { faqSchema } from "@/lib/validation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { logAudit } from "@/lib/audit";
import { z } from "zod";

export const dynamic = "force-dynamic";

const deleteSchema = z.object({ id: z.string().uuid() });

export async function POST(request: Request) {
  try {
    const session = await requireApiAdmin();
    const payload = faqSchema.parse(await readJson(request));
    const admin = createSupabaseAdminClient();

    const row = {
      question: payload.question,
      answer: payload.answer,
      category: payload.category,
      position: payload.position,
      published: payload.published,
    };

    let id = payload.id ?? null;
    if (id) {
      const { error } = await admin.from("faqs").update(row).eq("id", id);
      if (error) throw new ApiError("Could not save that FAQ.", 500, error.message);
    } else {
      const { data, error } = await admin.from("faqs").insert(row).select("id").single();
      if (error) throw new ApiError("Could not create that FAQ.", 500, error.message);
      id = data.id as string;
    }

    await logAudit({
      actorId: session.user.id,
      action: `faq.${payload.id ? "updated" : "created"}`,
      targetType: "faq",
      targetId: id,
      metadata: { category: payload.category, published: payload.published },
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
    const { error } = await admin.from("faqs").delete().eq("id", id);
    if (error) throw new ApiError("Could not delete that FAQ.", 500, error.message);

    await logAudit({
      actorId: session.user.id,
      action: "faq.deleted",
      targetType: "faq",
      targetId: id,
      ipAddress: getClientIp(request),
    });
    return jsonOk({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
