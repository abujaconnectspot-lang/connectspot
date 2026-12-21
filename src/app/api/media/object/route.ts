import { NextResponse } from "next/server";
import { getMediaObject, verifyMediaToken } from "@/lib/storage";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");
  if (!token) {
    return NextResponse.json({ error: "Missing token." }, { status: 400 });
  }

  const payload = verifyMediaToken(token);
  if (!payload) {
    return NextResponse.json({ error: "This link is invalid or has expired." }, { status: 403 });
  }

  const media = await getMediaObject(payload.bucket, payload.path);
  if (!media || !media.bytes) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

  const body = media.bytes instanceof ArrayBuffer
    ? Buffer.from(media.bytes)
    : ArrayBuffer.isView(media.bytes)
      ? Buffer.from(media.bytes.buffer, media.bytes.byteOffset, media.bytes.byteLength)
      : Buffer.from(media.bytes as Uint8Array);

  return new Response(new Uint8Array(body), {
    status: 200,
    headers: {
      "Content-Type": String(media.content_type || "application/octet-stream"),
      "Content-Length": String(body.byteLength),
      "Cache-Control": "private, max-age=3600, stale-while-revalidate=60",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
