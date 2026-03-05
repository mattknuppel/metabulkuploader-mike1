import { NextRequest, NextResponse } from "next/server";
import { getSettings } from "@/lib/get-settings";
import { getAdSets, createAdSet } from "@/lib/meta-api";

export async function GET(req: NextRequest) {
  const campaignId = req.nextUrl.searchParams.get("campaignId");
  if (!campaignId) return NextResponse.json({ error: "campaignId required" }, { status: 400 });

  const s = await getSettings();
  if (!s) return NextResponse.json({ error: "Not configured" }, { status: 400 });

  try {
    const adSets = await getAdSets(campaignId, s.metaAccessToken);
    return NextResponse.json({ adSets });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function POST(req: NextRequest) {
  const { name, campaignId, sourceAdSetId } = await req.json();
  if (!name || !campaignId || !sourceAdSetId) {
    return NextResponse.json({ error: "name, campaignId, and sourceAdSetId required" }, { status: 400 });
  }

  const s = await getSettings();
  if (!s?.selectedAdAccountId) return NextResponse.json({ error: "Not configured" }, { status: 400 });

  try {
    const adSet = await createAdSet(s.selectedAdAccountId, s.metaAccessToken, {
      name,
      campaignId,
      sourceAdSetId,
      isDynamicCreative: false,
    });
    return NextResponse.json({ adSet });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
