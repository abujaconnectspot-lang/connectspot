import "server-only";
import { randomUUID } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const STORAGE_BUCKETS = {
  profilePhotos: "profile-photos",
  chatImages: "chat-images",
  verification: "verification",
} as const;

export type StorageBucket = (typeof STORAGE_BUCKETS)[keyof typeof STORAGE_BUCKETS];

export function buildStoragePath(userId: string, extension = "webp") {
  return `${userId}/${Date.now()}-${randomUUID()}.${extension}`;
}

export async function uploadPrivateObject({
  bucket,
  path,
  body,
  contentType,
}: {
  bucket: StorageBucket;
  path: string;
  body: Buffer;
  contentType: string;
}) {
  const admin = createSupabaseAdminClient();
  const { error } = await admin.storage.from(bucket).upload(path, body, {
    contentType,
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw new Error(`Upload failed: ${error.message}`);
  return path;
}

export async function removePrivateObjects(bucket: StorageBucket, paths: string[]) {
  if (paths.length === 0) return;
  const admin = createSupabaseAdminClient();
  const { error } = await admin.storage.from(bucket).remove(paths);
  if (error) console.error("[storage] remove failed", { bucket, error: error.message });
}

export async function signedUrlMap(
  paths: Array<string | null | undefined>,
  bucket: StorageBucket = STORAGE_BUCKETS.profilePhotos,
  expiresInSeconds = 3600,
): Promise<Map<string, string>> {
  const unique = Array.from(new Set(paths.filter((path): path is string => Boolean(path))));
  const result = new Map<string, string>();
  if (unique.length === 0) return result;

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.storage.from(bucket).createSignedUrls(unique, expiresInSeconds);
  if (error || !data) {
    console.error("[storage] signing failed", error?.message);
    return result;
  }
  for (const item of data) {
    if (item.path && item.signedUrl) result.set(item.path, item.signedUrl);
  }
  return result;
}

export async function signedUrl(
  path: string | null | undefined,
  bucket: StorageBucket = STORAGE_BUCKETS.profilePhotos,
  expiresInSeconds = 3600,
) {
  if (!path) return null;
  const map = await signedUrlMap([path], bucket, expiresInSeconds);
  return map.get(path) ?? null;
}
