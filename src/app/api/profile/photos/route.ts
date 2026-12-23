import { getApiSession, jsonOk, handleApiError, ApiError, assertContentLength } from "@/lib/api";
import { processImage, MAX_IMAGE_BYTES } from "@/lib/images";
import { buildStoragePath, removePrivateObjects, signedUrlMap, STORAGE_BUCKETS, uploadPrivateObject } from "@/lib/storage";
import { moderateImage } from "@/lib/moderation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { MAX_PHOTOS } from "@/lib/constants";
import { isSupabaseAdminConfigured } from "@/lib/server/env";
import { randomUUID } from "node:crypto";

export const dynamic = "force-dynamic";

async function getPrimaryApprovedPhotoPath(admin: ReturnType<typeof createSupabaseAdminClient>, userId: string) {
  const { data } = await admin
    .from("photos")
    .select("path")
    .eq("user_id", userId)
    .eq("moderation_status", "approved")
    .order("position", { ascending: true })
    .limit(1)
    .maybeSingle();
  return (data?.path as string | undefined) ?? null;
}

async function requireReverificationIfPrimaryChanged(
  admin: ReturnType<typeof createSupabaseAdminClient>,
  userId: string,
  previousPrimaryPath: string | null,
) {
  const { data: profile } = await admin
    .from("profiles")
    .select("id, verified_selfie")
    .eq("id", userId)
    .maybeSingle();
  if (!profile?.verified_selfie) return;

  const nextPrimary = await getPrimaryApprovedPhotoPath(admin, userId);
  if (nextPrimary === previousPrimaryPath) return;

  await admin.from("profiles").update({ verified_selfie: false }).eq("id", userId);

  // Revoke the latest approved selfie verification so history reflects why badge was removed.
  const { data: latestApproved } = await admin
    .from("verification_requests")
    .select("id")
    .eq("user_id", userId)
    .eq("type", "selfie")
    .eq("status", "approved")
    .order("reviewed_at", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const now = new Date().toISOString();
  const reason = "Primary profile photo changed. Please submit a new selfie for verification.";
  if (latestApproved?.id) {
    await admin
      .from("verification_requests")
      .update({
        status: "revoked",
        reviewed_at: now,
        notes: reason,
        rejection_reason: reason,
      })
      .eq("id", latestApproved.id);
  } else {
    await admin.from("verification_requests").insert({
      id: randomUUID(),
      user_id: userId,
      type: "selfie",
      media_path: "system://primary-photo-changed",
      profile_photo_path: nextPrimary,
      pose_prompt: null,
      status: "revoked",
      reviewed_at: now,
      notes: reason,
      rejection_reason: reason,
    });
  }

  await admin.from("notifications").insert({
    id: randomUUID(),
    user_id: userId,
    type: "verification",
    payload: {
      approved: false,
      status: "revoked",
      reason,
      target: "/app/verification",
    },
    read_at: null,
    created_at: now,
  });
}

export async function POST(request: Request) {
  try {
    const session = await getApiSession();
    assertContentLength(request, MAX_IMAGE_BYTES + 512_000);

    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) throw new ApiError("Choose an image to upload.", 400);

    const admin = createSupabaseAdminClient();
    const { count } = await admin
      .from("photos")
      .select("id", { count: "exact", head: true })
      .eq("user_id", session.user.id)
      .neq("moderation_status", "rejected");
    if ((count ?? 0) >= MAX_PHOTOS) {
      throw new ApiError(`You can upload up to ${MAX_PHOTOS} photos. Remove one first.`, 422);
    }

    const input = Buffer.from(await file.arrayBuffer());
    let processed;
    try {
      processed = await processImage(input);
    } catch (error) {
      throw new ApiError(error instanceof Error ? error.message : "That image could not be processed.", 422);
    }

    const path = buildStoragePath(session.user.id);
    await uploadPrivateObject({
      bucket: STORAGE_BUCKETS.profilePhotos,
      path,
      body: processed.buffer,
      contentType: processed.contentType,
    });

    const nextPosition = Math.min(count ?? 0, MAX_PHOTOS - 1);
    const { data: photo, error } = await admin
      .from("photos")
      .insert({
        user_id: session.user.id,
        path,
        position: nextPosition,
        moderation_status: "pending",
      })
      .select("*")
      .single();

    if (error || !photo) {
      await removePrivateObjects(STORAGE_BUCKETS.profilePhotos, [path]);
      throw new ApiError("Could not save that photo.", 500, error?.message);
    }

    const moderation = await moderateImage({
      bucket: STORAGE_BUCKETS.profilePhotos,
      path,
    });
    if (moderation.status !== "pending") {
      await admin
        .from("photos")
        .update({
          moderation_status: moderation.status,
          moderation_reason: moderation.labels.join(", ") || null,
        })
        .eq("id", photo.id);
    }

    let url: string | null = null;
    if (isSupabaseAdminConfigured()) {
      const urls = await signedUrlMap([path], STORAGE_BUCKETS.profilePhotos);
      url = urls.get(path) ?? null;
    }

    // Uploading does not change the current primary, so no re-verification trigger here.

    return jsonOk({
      id: photo.id as string,
      url,
      position: photo.position as number,
      moderation_status: moderation.status,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getApiSession();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) throw new ApiError("Missing photo id.", 400);

    const admin = createSupabaseAdminClient();
    const previousPrimary = await getPrimaryApprovedPhotoPath(admin, session.user.id);
    const { data: photo } = await admin
      .from("photos")
      .select("id, path, user_id")
      .eq("id", id)
      .eq("user_id", session.user.id)
      .maybeSingle();
    if (!photo) throw new ApiError("Photo not found.", 404);

    await admin.from("photos").delete().eq("id", id);
    await removePrivateObjects(STORAGE_BUCKETS.profilePhotos, [photo.path as string]);

    await requireReverificationIfPrimaryChanged(admin, session.user.id, previousPrimary);

    return jsonOk({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getApiSession();
    const body = (await readJsonSafe(request)) as { order?: unknown };
    if (!Array.isArray(body.order) || body.order.length === 0) {
      throw new ApiError("Send the new photo order.", 400);
    }

    const admin = createSupabaseAdminClient();
    const previousPrimary = await getPrimaryApprovedPhotoPath(admin, session.user.id);
    const { data: photos } = await admin
      .from("photos")
      .select("id")
      .eq("user_id", session.user.id);
    const owned = new Set((photos ?? []).map((photo: any) => photo.id as string));

    const order = body.order.filter((value): value is string => typeof value === "string" && owned.has(value));
    if (order.length === 0) throw new ApiError("No photos to reorder.", 422);

    await Promise.all(
      order.map((id, index) =>
        admin.from("photos").update({ position: Math.min(index, MAX_PHOTOS - 1) }).eq("id", id),
      ),
    );

    await requireReverificationIfPrimaryChanged(admin, session.user.id, previousPrimary);

    return jsonOk({ reordered: true });
  } catch (error) {
    return handleApiError(error);
  }
}

async function readJsonSafe(request: Request) {
  try {
    return (await request.json()) as Record<string, unknown>;
  } catch {
    throw new ApiError("Invalid JSON body.", 400);
  }
}
