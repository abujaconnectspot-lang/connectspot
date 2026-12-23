import "server-only";
import { createHash, randomUUID } from "node:crypto";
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
  const ownerId = path.split("/")[0] || null;
  const sha256 = createHash("sha256").update(body).digest("hex");
  await dbExecute(
    `INSERT INTO media_objects (path, bucket, owner_id, content_type, size_bytes, sha256, data, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [path, bucket, ownerId, contentType, body.byteLength, sha256, new Uint8Array(body), new Date().toISOString()],
  );
  return path;
}

export async function getMediaObject(bucket: StorageBucket | string, path: string) {
  const row = await dbQueryOne(
    "SELECT content_type, data FROM media_objects WHERE bucket = ? AND path = ?",
    [bucket, path],
  ) as { content_type: string; data: unknown } | null;
  if (!row) return null;
  return { content_type: row.content_type, bytes: row.data as Uint8Array };
}

export async function removePrivateObjects(bucket: StorageBucket, paths: string[]) {
  if (paths.length === 0) return;
  for (const path of paths) {
    await dbExecute("DELETE FROM media_objects WHERE bucket = ? AND path = ?", [bucket, path]).catch((error) => {
      console.error("[storage] remove failed", { bucket, path, error });
    });
  }
}

export function signedUrl(path: string, bucket: StorageBucket, expiresInSeconds = 3600) {
  return signMediaUrl(bucket, path, expiresInSeconds);
}

export async function signedUrlMap(paths: Array<string | null | undefined>, bucket: StorageBucket) {
  const result = new Map<string, string>();
  for (const path of paths) {
    if (path) result.set(path, signMediaUrl(bucket, path, 3600));
  }
  return result;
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
