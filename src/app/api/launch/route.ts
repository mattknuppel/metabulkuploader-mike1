import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { uploadBatches, creatives } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSettings } from "@/lib/get-settings";
import {
  uploadImageToMeta,
  uploadVideoToMeta,
  createAdCreative,
  createAd,
  createAdSet,
  getVideoThumbnails,
} from "@/lib/meta-api";
import { readFile } from "fs/promises";

async function uploadMedia(
  creative: typeof creatives.$inferSelect,
  adAccountId: string,
  accessToken: string
) {
  const fileBuffer = await readFile(creative.filePath);
  let imageHash: string | undefined;
  let videoId: string | undefined;

  if (creative.fileType === "image") {
    const result = await uploadImageToMeta(adAccountId, accessToken, fileBuffer, creative.fileName);
    imageHash = result.hash;
  } else {
    const result = await uploadVideoToMeta(adAccountId, accessToken, fileBuffer, creative.fileName);
    videoId = result.videoId;
  }

  let thumbnailUrl: string | undefined;
  if (creative.fileType === "video") {
    if (creative.thumbnailPath) {
      const thumbBuffer = await readFile(creative.thumbnailPath);
      const thumbResult = await uploadImageToMeta(adAccountId, accessToken, thumbBuffer, `thumb_${creative.fileName}`);
      thumbnailUrl = `https://creative.facebook.com/adimage/hash/${thumbResult.hash}`;
    } else if (videoId) {
      for (let attempt = 0; attempt < 10; attempt++) {
        await new Promise((r) => setTimeout(r, 3000));
        try {
          const thumbs = await getVideoThumbnails(videoId, accessToken);
          if (thumbs.length > 0 && thumbs[0].uri) {
            thumbnailUrl = thumbs[0].uri;
            break;
          }
        } catch {
        }
      }
    }
  }

  return { imageHash, videoId, thumbnailUrl };
}

export async function POST(req: NextRequest) {
  const { batchId } = await req.json();
  if (!batchId) return NextResponse.json({ error: "batchId required" }, { status: 400 });

  const s = await getSettings();
  if (!s?.selectedAdAccountId || !s.metaAccessToken || !s.selectedPageId) {
    return NextResponse.json({ error: "Settings not configured (need token, ad account, and page)" }, { status: 400 });
  }

  const [batch] = await db.select().from(uploadBatches).where(eq(uploadBatches.id, batchId));
  if (!batch) return NextResponse.json({ error: "Batch not found" }, { status: 404 });
  if (!batch.adSetId) return NextResponse.json({ error: "No ad set selected" }, { status: 400 });
  if (!batch.campaignId) return NextResponse.json({ error: "No campaign selected" }, { status: 400 });
  if (!batch.websiteUrl) return NextResponse.json({ error: "No website URL" }, { status: 400 });
  if (!batch.primaryTexts?.length) return NextResponse.json({ error: "No primary texts" }, { status: 400 });
  if (!batch.headlines?.length) return NextResponse.json({ error: "No headlines" }, { status: 400 });

  const batchCreatives = await db.select().from(creatives).where(eq(creatives.batchId, batchId));
  if (batchCreatives.length === 0) return NextResponse.json({ error: "No creatives in batch" }, { status: 400 });

  await db.update(uploadBatches).set({ status: "uploading" }).where(eq(uploadBatches.id, batchId));

  let adsCreated = 0;
  let adsErrored = 0;
  const errorLog: string[] = [];
  const adSetMode = batch.adSetMode || "single";
  const adSetName = batch.adSetName || "Ad Set";

  if (adSetMode === "single") {
    const singleAdSetId = batch.adSetId!;

    for (const creative of batchCreatives) {
      try {
        const { imageHash, videoId, thumbnailUrl } = await uploadMedia(creative, s.selectedAdAccountId, s.metaAccessToken);
        await db.update(creatives).set({ status: "uploading" }).where(eq(creatives.id, creative.id));

        const creativeBaseName = creative.adName || creative.fileName.replace(/\.[^.]+$/, "");

        const adCreative = await createAdCreative(s.selectedAdAccountId, s.metaAccessToken, {
          name: `${creativeBaseName} - Creative`,
          imageHash,
          videoId,
          thumbnailUrl,
          primaryTexts: [batch.primaryTexts![0]],
          headlines: [batch.headlines![0]],
          descriptions: batch.descriptions?.length ? [batch.descriptions[0]] : [""],
          ctaType: batch.ctaType || "LEARN_MORE",
          websiteUrl: batch.websiteUrl!,
          displayLink: batch.displayLink || undefined,
          pageId: s.selectedPageId!,
          enhancementsEnabled: batch.enhancementsEnabled || false,
        });

        const ad = await createAd(s.selectedAdAccountId, s.metaAccessToken, {
          name: creativeBaseName,
          adSetId: singleAdSetId,
          creativeId: adCreative.id,
          status: batch.launchAsPaused ? "PAUSED" : "ACTIVE",
        });

        await db.update(creatives).set({ status: "created", metaAdId: ad.id, metaCreativeId: adCreative.id }).where(eq(creatives.id, creative.id));
        adsCreated++;
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : "Unknown error";
        errorLog.push(`${creative.fileName}: ${msg}`);
        adsErrored++;
        await db.update(creatives).set({ status: "error", errorMessage: msg }).where(eq(creatives.id, creative.id));
      }
    }
  } else {
    for (const creative of batchCreatives) {
      try {
        const { imageHash, videoId, thumbnailUrl } = await uploadMedia(creative, s.selectedAdAccountId, s.metaAccessToken);
        await db.update(creatives).set({ status: "uploading" }).where(eq(creatives.id, creative.id));

        const creativeBaseName = creative.adName || creative.fileName.replace(/\.[^.]+$/, "");
        const perCreativeAdSetName = `${adSetName} - ${creativeBaseName}`;

        const newAdSet = await createAdSet(s.selectedAdAccountId, s.metaAccessToken, {
          name: perCreativeAdSetName,
          campaignId: batch.campaignId!,
          sourceAdSetId: batch.adSetId!,
          isDynamicCreative: true,
        });

        const adCreative = await createAdCreative(s.selectedAdAccountId, s.metaAccessToken, {
          name: `${creativeBaseName} - Creative`,
          imageHash,
          videoId,
          thumbnailUrl,
          primaryTexts: batch.primaryTexts || [],
          headlines: batch.headlines || [],
          descriptions: batch.descriptions || [],
          ctaType: batch.ctaType || "LEARN_MORE",
          websiteUrl: batch.websiteUrl!,
          displayLink: batch.displayLink || undefined,
          pageId: s.selectedPageId!,
          enhancementsEnabled: batch.enhancementsEnabled || false,
          useDynamicCreative: true,
        });

        const ad = await createAd(s.selectedAdAccountId, s.metaAccessToken, {
          name: creativeBaseName,
          adSetId: newAdSet.id,
          creativeId: adCreative.id,
          status: batch.launchAsPaused ? "PAUSED" : "ACTIVE",
        });

        await db.update(creatives).set({ status: "created", metaAdId: ad.id, metaCreativeId: adCreative.id }).where(eq(creatives.id, creative.id));
        adsCreated++;
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : "Unknown error";
        errorLog.push(`${creative.fileName}: ${msg}`);
        adsErrored++;
        await db.update(creatives).set({ status: "error", errorMessage: msg }).where(eq(creatives.id, creative.id));
      }
    }
  }

  const finalStatus = adsErrored === batchCreatives.length ? "error" : "complete";
  await db.update(uploadBatches).set({ status: finalStatus, adsCreated, adsErrored, errorLog }).where(eq(uploadBatches.id, batchId));

  return NextResponse.json({ status: finalStatus, adsCreated, adsErrored, errorLog });
}
