import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { creatives } from "@/db/schema";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const batchId = Number(formData.get("batchId"));
  if (!batchId) return NextResponse.json({ error: "batchId required" }, { status: 400 });

  const files = formData.getAll("files") as File[];
  if (files.length === 0) return NextResponse.json({ error: "No files provided" }, { status: 400 });

  const uploadDir = path.join(process.cwd(), "uploads", String(batchId));
  await mkdir(uploadDir, { recursive: true });

  const results = [];

  for (const file of files) {
    const buffer = Buffer.from(await file.arrayBuffer());
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const filePath = path.join(uploadDir, safeName);
    await writeFile(filePath, buffer);

    const isVideo = file.type.startsWith("video/");
    const nameWithoutExt = safeName.replace(/\.[^.]+$/, "");

    const [inserted] = await db
      .insert(creatives)
      .values({
        batchId,
        fileName: file.name,
        fileType: isVideo ? "video" : "image",
        mimeType: file.type,
        filePath,
        fileSize: buffer.length,
        adName: nameWithoutExt,
      })
      .returning();

    results.push(inserted);
  }

  return NextResponse.json({ creatives: results });
}
