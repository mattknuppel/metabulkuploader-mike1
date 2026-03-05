import { NextResponse } from "next/server";
import { getSettings } from "@/lib/get-settings";
import { getPages } from "@/lib/meta-api";

export async function GET() {
  const s = await getSettings();
  if (!s) return NextResponse.json({ error: "Not configured" }, { status: 400 });

  try {
    const pages = await getPages(s.metaAccessToken);
    return NextResponse.json({ pages });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
