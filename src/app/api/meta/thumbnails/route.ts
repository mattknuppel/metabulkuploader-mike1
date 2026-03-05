import { NextRequest, NextResponse } from "next/server";
import { getSettings } from "@/lib/get-settings";
import { getVideoThumbnails } from "@/lib/meta-api";

export async function GET(req: NextRequest) {
  const videoId = req.nextUrl.searchParams.get("videoId");
  if (!videoId) return NextResponse.json({ error: "videoId required" }, { status: 400 });

  const s = await getSettings();
  if (!s) return NextResponse.json({ error: "Not configured" }, { status: 400 });

  try {
    const thumbnails = await getVideoThumbnails(videoId, s.metaAccessToken);
    return NextResponse.json({ thumbnails });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
