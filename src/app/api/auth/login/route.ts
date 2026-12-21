import { z } from "zod";
import { signIn } from "@/lib/auth/account";
import { handleApiError, jsonError, jsonOk, readJson } from "@/lib/api";
import { isDatabaseConfigured } from "@/lib/server/env";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(200),
});

export async function POST(request: Request) {
  try {
    if (!isDatabaseConfigured()) return jsonError("Authentication is not configured on this deployment yet.", 503);
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const limit = await rateLimit(`login:${ip}`, 20, 10 * 60);
    if (!limit.success) {
      return jsonError("Too many sign-in attempts. Please wait a bit and try again.", 429);
    }
    const body = schema.parse(await readJson(request));
    const user = await signIn(body.email, body.password);
    if (!user) return jsonError("That email and password combination is not correct.", 401);
    if (!user.email_verified_at && process.env.NODE_ENV === "production") {
      // Allow sign-in but the app can still show a confirmation reminder.
    }
    return jsonOk({ authenticated: true });
  } catch (error) {
    return handleApiError(error);
  }
}
