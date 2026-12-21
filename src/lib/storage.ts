import "server-only";
import { randomUUID } from "node:crypto";
import { dbExecute, dbQuery, dbQueryOne } from "@/lib/db/client";
import { signPayload, verifyPayload } from "@/lib/security";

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
  const id = randomUUID();
  const ownerId = path.split("/")[0] || null;
  await dbExecute(
    `INSERT INTO media_objects (id, bucket, path, owner_user_id, content_type, byte_size, bytes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, bucket, path, ownerId, contentType, body.byteLength, new Uint8Array(body), new Date().toISOString()],
  );
  return path;
}

export async function removePrivateObjects(bucket: StorageBucket, paths: string[]) {
  if (paths.length === 0) return;
  for (const path of paths) {
    await dbExecute("DELETE FROM media_objects WHERE bucket = ? AND path = ?", [bucket, path]).catch((error) => {
      console.error("[storage] remove failed", { bucket, path, error });
    });
  }
}

type MediaTokenPayload = { bucket: string; path: string; exp: number };

function signMediaUrl(bucket: string, path: string, expiresInSeconds: number) {
  const token = signPayload({ bucket, path, exp: Date.now() + expiresInSeconds * 1000 } satisfies MediaTokenPayload);
  return `/api/media/object?token=${encodeURIComponent(token)}`;
}

export function verifyMediaToken(token: string): { bucket: string; path: string } | null {
  const payload = verifyPayload<MediaTokenPayload>(token);
  if (!payload || typeof payload.bucket !== "string" || typeof payload.path !== "string") return null;
  return { bucket: payload.bucket, path: payload.path };
}

export async function signedUrlMap(
  paths: Array<string | null | undefined>,
  bucket: StorageBucket = STORAGE_BUCKETS.profilePhotos,
  expiresInSeconds = 3600,
): Promise<Map<string, string>> {
  const unique = Array.from(new Set(paths.filter((path): path is string => Boolean(path))));
  const result = new Map<string, string>();
  if (unique.length === 0) return result;

  // Only sign paths that actually exist to avoid broken image links.
  const rows = await dbQuery(
    `SELECT path FROM media_objects WHERE bucket = ? AND path IN (${unique.map(() => "?").join(", ")})`,
    [bucket, ...unique],
  );
  const existing = new Set(rows.map((r) => String(r.path)));
  for (const path of unique) {
    if (existing.has(path)) result.set(path, signMediaUrl(bucket, path, expiresInSeconds));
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

export async function getMediaObject(bucket: string, path: string) {
  return dbQueryOne(
    "SELECT bucket, path, content_type, byte_size, bytes FROM media_objects WHERE bucket = ? AND path = ?",
    [bucket, path],
  );
}
