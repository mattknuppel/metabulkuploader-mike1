import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { uploadBatches, creatives } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  const batches = await db.select().from(uploadBatches).orderBy(desc(uploadBatches.createdAt));
  return NextResponse.json({ batches });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const [batch] = await db
    .insert(uploadBatches)
    .values({
      name: body.name || `Batch ${new Date().toLocaleDateString()}`,
    })
    .returning();
  return NextResponse.json({ batch });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { id, ...updates } = body;
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  await db.update(uploadBatches).set(updates).where(eq(uploadBatches.id, id));
  const [updated] = await db.select().from(uploadBatches).where(eq(uploadBatches.id, id));
  return NextResponse.json({ batch: updated });
}
