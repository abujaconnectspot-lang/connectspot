import { z } from "zod";
import { requestPasswordReset } from "@/lib/auth/account";
import { handleApiError, jsonOk, readJson } from "@/lib/api";

const schema = z.object({ email: z.string().trim().email().max(255) });

export async function POST(request: Request) {
  try {
    const body = schema.parse(await readJson(request).catch(() => ({})));
    await requestPasswordReset(body.email).catch(() => null);
    return jsonOk({ sent: true });
  } catch (error) {
    return handleApiError(error);
  }
}
