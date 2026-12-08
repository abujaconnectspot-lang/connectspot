import { getApiSession, jsonOk, handleApiError, ApiError, assertContentLength } from "@/lib/api";
import { createVerificationPreview, MAX_IMAGE_BYTES } from "@/lib/images";
import { buildStoragePath, STORAGE_BUCKETS, uploadPrivateObject } from "@/lib/storage";
import { z } from "zod";

export const dynamic = "force-dynamic";

const typeSchema = z.enum(["selfie", "id"]);

export async function POST(request: Request) {
  try {
    const session = await getApiSession();
    assertContentLength(request, MAX_IMAGE_BYTES + 512_000);

    const form = await request.formData();
    const file = form.get("file");
    const type = typeSchema.parse(String(form.get("type") ?? "selfie"));
    const posePrompt = String(form.get("pose_prompt") ?? "").slice(0, 120) || null;

    if (!(file instanceof File)) throw new ApiError("Choose a photo for verification.", 400);

    const input = Buffer.from(await file.arrayBuffer());
    let processed;
    try {
      processed = await createVerificationPreview(input);
    } catch (error) {
      throw new ApiError(error instanceof Error ? error.message : "That image could not be processed.", 422);
    }

    const path = buildStoragePath(session.user.id);
    await uploadPrivateObject({
      bucket: STORAGE_BUCKETS.verification,
      path,
      body: processed.buffer,
      contentType: processed.contentType,
    });

    const { data: verification, error } = await session.supabase
      .from("verification_requests")
      .insert({
        user_id: session.user.id,
        type,
        media_path: path,
        pose_prompt: posePrompt,
        status: "pending",
      })
      .select("id, type, status, created_at")
      .single();

    if (error || !verification) {
      throw new ApiError("Could not save your verification request.", 500, error?.message);
    }

    return jsonOk({ request: verification });
  } catch (error) {
    return handleApiError(error);
  }
}
