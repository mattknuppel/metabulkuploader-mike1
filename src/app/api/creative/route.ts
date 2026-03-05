import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { creatives } from "@/db/schema";
import { eq } from "drizzle-orm";
import { unlink } from "fs/promises";

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { id, ...updates } = body;
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  await db.update(creatives).set(updates).where(eq(creatives.id, id));
  const [updated] = await db.select().from(creatives).where(eq(creatives.id, id));
  return NextResponse.json({ creative: updated });
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const [creative] = await db.select().from(creatives).where(eq(creatives.id, id));
  if (creative) {
    try {
      await unlink(creative.filePath);
    } catch {
      // file may not exist
    }
    await db.delete(creatives).where(eq(creatives.id, id));
  }
  return NextResponse.json({ success: true });
}
