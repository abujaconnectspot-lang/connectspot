import "server-only";
import { serverEnv } from "@/lib/server/env";

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();
let lastSweep = Date.now();

function sweep(now: number) {
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetAt: number;
}

async function upstashRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult | null> {
  if (!serverEnv.upstashUrl || !serverEnv.upstashToken) return null;
  try {
    const response = await fetch(`${serverEnv.upstashUrl}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serverEnv.upstashToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", key],
        ["EXPIRE", key, String(windowSeconds)],
        ["TTL", key],
      ]),
      cache: "no-store",
    });
    if (!response.ok) return null;
    const data = (await response.json()) as Array<{ result: number }>;
    const count = Number(data[0]?.result ?? 0);
    const ttl = Number(data[2]?.result ?? windowSeconds);
    const resetAt = Date.now() + Math.max(ttl, 0) * 1000;
    return { success: count <= limit, remaining: Math.max(0, limit - count), resetAt };
  } catch (error) {
    console.error("[rate-limit] upstash failed, using memory fallback", error);
    return null;
  }
}

/**
 * Fixed-window rate limiter. Uses Upstash when configured (multi-instance safe)
 * and falls back to an in-process map for local development and previews.
 */
export async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  const distributed = await upstashRateLimit(`rl:${key}`, limit, windowSeconds);
  if (distributed) return distributed;

  const now = Date.now();
  sweep(now);
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowSeconds * 1000;
    buckets.set(key, { count: 1, resetAt });
    return { success: true, remaining: limit - 1, resetAt };
  }
  existing.count += 1;
  return {
    success: existing.count <= limit,
    remaining: Math.max(0, limit - existing.count),
    resetAt: existing.resetAt,
  };
}

export async function enforceRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
  message = "Too many requests. Please slow down and try again shortly.",
) {
  const result = await rateLimit(key, limit, windowSeconds);
  if (!result.success) {
    const error = new Error(message);
    error.name = "RateLimitError";
    throw error;
  }
  return result;
}
