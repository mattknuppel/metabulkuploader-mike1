import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { creatives } from "@/db/schema";
import { eq } from "drizzle-orm";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const creativeId = Number(formData.get("creativeId"));
  const file = formData.get("thumbnail") as File | null;

  if (!creativeId || !file) {
    return NextResponse.json({ error: "creativeId and thumbnail file required" }, { status: 400 });
  }

  const [creative] = await db.select().from(creatives).where(eq(creatives.id, creativeId));
  if (!creative) return NextResponse.json({ error: "Creative not found" }, { status: 404 });

  const uploadDir = path.join(process.cwd(), "uploads", String(creative.batchId), "thumbnails");
  await mkdir(uploadDir, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  const safeName = `thumb_${creativeId}_${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const filePath = path.join(uploadDir, safeName);
  await writeFile(filePath, buffer);

  await db.update(creatives).set({ thumbnailPath: filePath }).where(eq(creatives.id, creativeId));

  return NextResponse.json({ success: true, thumbnailPath: filePath });
}
