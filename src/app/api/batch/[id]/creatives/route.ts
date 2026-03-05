import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { creatives } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rows = await db.select().from(creatives).where(eq(creatives.batchId, Number(id)));
  return NextResponse.json({ creatives: rows });
}
