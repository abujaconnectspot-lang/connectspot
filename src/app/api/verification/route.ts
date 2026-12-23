import { getApiSession, jsonOk, handleApiError, ApiError, assertContentLength } from "@/lib/api";
import { createVerificationPreview, MAX_IMAGE_BYTES } from "@/lib/images";
import { buildStoragePath, STORAGE_BUCKETS, uploadPrivateObject } from "@/lib/storage";
import { z } from "zod";
import { randomUUID } from "node:crypto";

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
    const consent = String(form.get("consent") ?? "") === "true";

    if (type === "selfie" && !consent) {
      throw new ApiError("Please confirm your consent before submitting a selfie for verification.", 400);
    }
    if (!(file instanceof File)) throw new ApiError("Capture a photo for verification.", 400);
    if (!file.type.startsWith("image/")) {
      throw new ApiError("Only image files are accepted for verification.", 415);
    }

    // Prevent duplicate pending requests of the same type.
    const { data: pending } = await session.supabase
      .from("verification_requests")
      .select("id")
      .eq("user_id", session.user.id)
      .eq("type", type)
      .eq("status", "pending")
      .maybeSingle();
    if (pending) {
      throw new ApiError("You already have a verification request awaiting review. Please wait for the result before submitting another.", 409);
    }

    // Capture current primary profile photo reference for reviewer comparison.
    const { data: primaryPhoto } = await session.supabase
      .from("photos")
      .select("path")
      .eq("user_id", session.user.id)
      .eq("moderation_status", "approved")
      .order("position", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (type === "selfie" && !primaryPhoto?.path) {
      throw new ApiError("Add an approved profile photo before requesting selfie verification so we can compare them.", 400);
    }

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

    const id = randomUUID();
    const { data: verification, error } = await session.supabase
      .from("verification_requests")
      .insert({
        id,
        user_id: session.user.id,
        type,
        media_path: path,
        profile_photo_path: (primaryPhoto?.path as string | undefined) ?? null,
        pose_prompt: type === "selfie" ? posePrompt : null,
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
