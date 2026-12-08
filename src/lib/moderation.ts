import "server-only";
import { serverEnv } from "@/lib/server/env";
import { signedUrl, STORAGE_BUCKETS } from "@/lib/storage";

export interface ModerationResult {
  status: "approved" | "pending" | "rejected";
  labels: string[];
  provider: string;
  raw?: Record<string, unknown>;
}

const SAFE_MODELS = ["nudity-2.0", "wad", "offensive-2.0", "gore-2.0"];

/**
 * Automated photo pre-screening. Anything uncertain goes to the human queue —
 * the platform never auto-publishes an image it cannot confidently classify.
 */
export async function moderateImage({
  bucket,
  path,
}: {
  bucket: string;
  path: string;
}): Promise<ModerationResult> {
  if (serverEnv.moderationProvider !== "sightengine" || !serverEnv.moderationApiKey) {
    return { status: "pending", labels: ["manual_review"], provider: "manual" };
  }

  const bucketKey =
    bucket === STORAGE_BUCKETS.chatImages
      ? STORAGE_BUCKETS.chatImages
      : bucket === STORAGE_BUCKETS.verification
        ? STORAGE_BUCKETS.verification
        : STORAGE_BUCKETS.profilePhotos;

  const url = await signedUrl(path, bucketKey, 600);
  if (!url) {
    return { status: "pending", labels: ["manual_review"], provider: "manual" };
  }

  try {
    const body = new URLSearchParams({
      models: SAFE_MODELS.join(","),
      url,
      api_user: serverEnv.moderationApiKey.split(":")[0] ?? "",
      api_secret: serverEnv.moderationApiKey.split(":")[1] ?? "",
    });

    const response = await fetch("https://api.sightengine.com/1.0/check.json", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      cache: "no-store",
    });
    const data = (await response.json().catch(() => ({}))) as {
      status?: string;
      nudity?: { sexual_activity?: number; sexual_display?: number; erotica?: number; very_suggestive?: number; none?: number };
      weapon?: number;
      offensive?: { prob?: number };
      gore?: { prob?: number };
      error?: { message?: string };
    };

    if (data.status !== "success") {
      console.error("[moderation] sightengine error", data.error?.message);
      return { status: "pending", labels: ["manual_review"], provider: "sightengine" };
    }

    const labels: string[] = [];
    const nudity = data.nudity ?? {};
    if ((nudity.sexual_activity ?? 0) > 0.15 || (nudity.sexual_display ?? 0) > 0.25) {
      labels.push("sexual_content");
    }
    if ((nudity.erotica ?? 0) > 0.45 || (nudity.very_suggestive ?? 0) > 0.75) {
      labels.push("suggestive");
    }
    if ((data.offensive?.prob ?? 0) > 0.7) labels.push("offensive");
    if ((data.gore?.prob ?? 0) > 0.5) labels.push("gore");
    if ((data.weapon ?? 0) > 0.5) labels.push("weapon");

    const rejected = labels.some((label) => ["sexual_content", "gore", "offensive", "weapon"].includes(label));
    return {
      status: rejected ? "rejected" : labels.length > 0 ? "pending" : "approved",
      labels,
      provider: "sightengine",
      raw: data as Record<string, unknown>,
    };
  } catch (error) {
    console.error("[moderation] request failed", error);
    return { status: "pending", labels: ["manual_review"], provider: "sightengine" };
  }
}

export function containsBlockedContactDetails(text: string) {
  const patterns = [
    /(?:\+?234|0)[\s-]?[789][01][\s-]?\d{3}[\s-]?\d{4}/,
    /[\w.+-]+@[\w-]+\.[\w.]+/,
    /\b(?:whatsapp|telegram|snapchat|instagram|imo|signal)\b/i,
    /(?:https?:\/\/|www\.)\S+/i,
  ];
  return patterns.some((pattern) => pattern.test(text));
}
