import { z } from "zod";
import { resetPassword } from "@/lib/auth/account";
import { handleApiError, jsonError, jsonOk, readJson } from "@/lib/api";

const schema = z.object({
  token: z.string().min(10).max(500),
  password: z.string().min(8).max(200),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await readJson(request));
    const ok = await resetPassword(body.token, body.password);
    if (!ok) return jsonError("This reset link is invalid or has expired.", 400);
    return jsonOk({ reset: true });
  } catch (error) {
    return handleApiError(error);
  }
}
