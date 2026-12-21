import { NextResponse, type NextRequest } from "next/server";
import { confirmEmail, createSession } from "@/lib/auth/account";
import { safeNextPath } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const token = requestUrl.searchParams.get("token");
  const type = requestUrl.searchParams.get("type");
  const next = safeNextPath(requestUrl.searchParams.get("next"), "/app/discover");

  if (!token) {
    return NextResponse.redirect(new URL("/login?error=link", requestUrl.origin));
  }

  if (type === "recovery") {
    return NextResponse.redirect(new URL(`/reset-password?token=${encodeURIComponent(token)}`, requestUrl.origin));
  }

  const user = await confirmEmail(token).catch(() => null);
  if (!user) {
    return NextResponse.redirect(new URL("/login?error=link", requestUrl.origin));
  }

  await createSession(user.id);
  return NextResponse.redirect(new URL(next, requestUrl.origin));
}
