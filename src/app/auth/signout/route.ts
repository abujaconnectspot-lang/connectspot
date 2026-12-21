import { NextResponse, type NextRequest } from "next/server";
import { signOut } from "@/lib/auth/account";

export async function POST(request: NextRequest) {
  await signOut().catch(() => undefined);
  return NextResponse.redirect(new URL("/", request.url), { status: 303 });
}

export async function GET(request: NextRequest) {
  return POST(request);
}
