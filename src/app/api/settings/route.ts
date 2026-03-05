import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const rows = await db.select().from(settings).limit(1);
  if (rows.length === 0) {
    return NextResponse.json({ configured: false });
  }
  const s = rows[0];
  return NextResponse.json({
    configured: true,
    hasToken: !!s.metaAccessToken,
    selectedAdAccountId: s.selectedAdAccountId,
    selectedAdAccountName: s.selectedAdAccountName,
    selectedPageId: s.selectedPageId,
    selectedPageName: s.selectedPageName,
    // Don't expose full token
    tokenPreview: s.metaAccessToken ? `...${s.metaAccessToken.slice(-8)}` : null,
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { metaAccessToken, selectedAdAccountId, selectedAdAccountName, selectedPageId, selectedPageName } = body;

  const existing = await db.select().from(settings).limit(1);

  if (existing.length > 0) {
    await db
      .update(settings)
      .set({
        ...(metaAccessToken !== undefined ? { metaAccessToken } : {}),
        ...(selectedAdAccountId !== undefined ? { selectedAdAccountId } : {}),
        ...(selectedAdAccountName !== undefined ? { selectedAdAccountName } : {}),
        ...(selectedPageId !== undefined ? { selectedPageId } : {}),
        ...(selectedPageName !== undefined ? { selectedPageName } : {}),
        updatedAt: new Date(),
      })
      .where(eq(settings.id, existing[0].id));
  } else {
    if (!metaAccessToken) {
      return NextResponse.json({ error: "Access token required" }, { status: 400 });
    }
    await db.insert(settings).values({
      metaAccessToken,
      selectedAdAccountId: selectedAdAccountId || null,
      selectedAdAccountName: selectedAdAccountName || null,
      selectedPageId: selectedPageId || null,
      selectedPageName: selectedPageName || null,
    });
  }

  return NextResponse.json({ success: true });
}
