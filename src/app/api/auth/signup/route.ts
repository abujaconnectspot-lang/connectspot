import { NextResponse } from "next/server";
import { z } from "zod";
import { createUser, getUserByEmail, sendConfirmationEmail, signIn } from "@/lib/auth/account";
import { handleApiError, jsonError, jsonOk, readJson } from "@/lib/api";
import { isDatabaseConfigured } from "@/lib/server/env";

const schema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(200),
  acceptedTerms: z.boolean().optional(),
  acceptedPrivacy: z.boolean().optional(),
  next: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    if (!isDatabaseConfigured()) return jsonError("Authentication is not configured on this deployment yet.", 503);
    const body = schema.parse(await readJson(request));
    const existing = await getUserByEmail(body.email);
    if (existing) {
      return jsonError("An account with this email already exists. Try signing in instead.", 409);
    }
    const user = await createUser({
      email: body.email,
      password: body.password,
      acceptedTerms: body.acceptedTerms,
      acceptedPrivacy: body.acceptedPrivacy,
    });
    if (!user) return jsonError("Could not create your account.", 500);

    // In production, require email confirmation. In local dev without email delivery, sign in directly.
    const confirm = await sendConfirmationEmail(user.email, user.id, body.next || "/app/onboarding");
    if (!confirm.sent && process.env.NODE_ENV !== "production") {
      await signIn(body.email, body.password);
      return jsonOk({ authenticated: true, next: body.next || "/app/onboarding" });
    }

    return jsonOk({ authenticated: false, confirmationRequired: true });
  } catch (error) {
    return handleApiError(error);
  }
}
