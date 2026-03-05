import { NextRequest, NextResponse } from "next/server";
import { getSettings } from "@/lib/get-settings";
import { getCampaigns } from "@/lib/meta-api";

export async function GET(req: NextRequest) {
  const s = await getSettings();
  if (!s?.selectedAdAccountId) return NextResponse.json({ error: "No ad account selected" }, { status: 400 });

  try {
    const campaigns = await getCampaigns(s.selectedAdAccountId, s.metaAccessToken);
    return NextResponse.json({ campaigns });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
