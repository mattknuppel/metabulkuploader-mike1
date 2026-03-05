import sharp from "sharp";

const META_API_BASE = "https://graph.facebook.com/v22.0";

export async function metaGet(endpoint: string, accessToken: string, params?: Record<string, string>) {
  const url = new URL(`${META_API_BASE}${endpoint}`);
  url.searchParams.set("access_token", accessToken);
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  }
  const res = await fetch(url.toString());
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Meta API error: ${res.status}`);
  }
  return res.json();
}

export async function metaPost(endpoint: string, accessToken: string, body: Record<string, unknown>) {
  const url = `${META_API_BASE}${endpoint}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, access_token: accessToken }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const msg = err?.error?.error_user_msg || err?.error?.message || `Meta API error: ${res.status}`;
    const detail = err?.error?.error_data ? ` [${JSON.stringify(err.error.error_data)}]` : "";
    throw new Error(`${msg}${detail}`);
  }
  return res.json();
}

export async function getAdAccounts(accessToken: string) {
  const data = await metaGet("/me/adaccounts", accessToken, {
    fields: "id,name,account_id,account_status,currency",
    limit: "100",
  });
  return data.data || [];
}

export async function getCampaigns(adAccountId: string, accessToken: string) {
  const data = await metaGet(`/${adAccountId}/campaigns`, accessToken, {
    fields: "id,name,status,objective",
    limit: "100",
  });
  return data.data || [];
}

export async function getAdSets(campaignId: string, accessToken: string) {
  const data = await metaGet(`/${campaignId}/adsets`, accessToken, {
    fields: "id,name,status",
    limit: "100",
  });
  return data.data || [];
}

export async function getAdSetDetails(adSetId: string, accessToken: string) {
  return metaGet(`/${adSetId}`, accessToken, {
    fields: "name,targeting,billing_event,optimization_goal,bid_amount,bid_strategy,daily_budget,lifetime_budget,start_time,end_time,promoted_object,destination_type,attribution_spec,status",
  });
}

export async function createAdSet(
  adAccountId: string,
  accessToken: string,
  params: {
    name: string;
    campaignId: string;
    sourceAdSetId: string;
    isDynamicCreative: boolean;
  }
) {
  const source = await getAdSetDetails(params.sourceAdSetId, accessToken);

  const targeting = { ...source.targeting };
  delete targeting.targeting_optimization;

  const body: Record<string, unknown> = {
    name: params.name,
    campaign_id: params.campaignId,
    targeting,
    billing_event: source.billing_event,
    optimization_goal: source.optimization_goal,
    status: "PAUSED",
  };

  if (source.bid_amount) body.bid_amount = source.bid_amount;
  if (source.bid_strategy) body.bid_strategy = source.bid_strategy;
  if (source.promoted_object) body.promoted_object = source.promoted_object;
  if (source.destination_type) body.destination_type = source.destination_type;
  if (source.attribution_spec) body.attribution_spec = source.attribution_spec;

  if (source.lifetime_budget && source.end_time) {
    const endTime = new Date(source.end_time);
    if (endTime > new Date()) {
      body.lifetime_budget = source.lifetime_budget;
      body.end_time = source.end_time;
    } else {
      body.daily_budget = "1100";
    }
  } else if (source.lifetime_budget) {
    body.daily_budget = "1100";
  } else if (source.daily_budget) {
    body.daily_budget = source.daily_budget;
  }

  delete body.dynamic_creative_spec;
  delete body.creative_sequence;
  delete body.use_new_app_click;
  body.is_dynamic_creative = params.isDynamicCreative;

  console.log("Creating ad set with body:", JSON.stringify(body, null, 2));

  return metaPost(`/${adAccountId}/adsets`, accessToken, body);
}

export async function uploadImageToMeta(
  adAccountId: string,
  accessToken: string,
  imageBuffer: Buffer,
  fileName: string
): Promise<{ hash: string }> {
  // Auto-convert unsupported formats (webp, bmp, tiff) to jpeg
  let finalBuffer = imageBuffer;
  let finalName = fileName;
  const ext = fileName.split(".").pop()?.toLowerCase();
  if (ext && !["jpg", "jpeg", "png"].includes(ext)) {
    finalBuffer = Buffer.from(await sharp(imageBuffer).jpeg({ quality: 90 }).toBuffer());
    finalName = fileName.replace(/\.[^.]+$/, ".jpg");
  }

  const formData = new FormData();
  formData.append("access_token", accessToken);
  formData.append("filename", finalName);
  formData.append("source", new Blob([new Uint8Array(finalBuffer)], { type: "image/jpeg" }), finalName);

  const res = await fetch(`${META_API_BASE}/${adAccountId}/adimages`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Image upload failed: ${res.status}`);
  }
  const data = await res.json();
  // Response format: { images: { [filename]: { hash: "..." } } }
  const images = data.images;
  const key = Object.keys(images)[0];
  return { hash: images[key].hash };
}

export async function uploadVideoToMeta(
  adAccountId: string,
  accessToken: string,
  videoBuffer: Buffer,
  fileName: string
): Promise<{ videoId: string }> {
  const formData = new FormData();
  formData.append("access_token", accessToken);
  formData.append("title", fileName);
  formData.append("source", new Blob([new Uint8Array(videoBuffer)]), fileName);

  const res = await fetch(`${META_API_BASE}/${adAccountId}/advideos`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Video upload failed: ${res.status}`);
  }
  const data = await res.json();
  return { videoId: data.id };
}

export async function getVideoThumbnails(videoId: string, accessToken: string) {
  const data = await metaGet(`/${videoId}/thumbnails`, accessToken);
  return data.data || [];
}

export async function createAdCreative(
  adAccountId: string,
  accessToken: string,
  params: {
    name: string;
    imageHash?: string;
    videoId?: string;
    thumbnailUrl?: string;
    primaryTexts: string[];
    headlines: string[];
    descriptions: string[];
    ctaType: string;
    websiteUrl: string;
    displayLink?: string;
    pageId: string;
    enhancementsEnabled: boolean;
    useDynamicCreative?: boolean;
  }
) {
  const hasMultipleVariations =
    params.primaryTexts.length > 1 || params.headlines.length > 1 || params.descriptions.length > 1;

  let creativeBody: Record<string, unknown>;

  if (hasMultipleVariations || params.useDynamicCreative) {
    const assetFeedSpec: Record<string, unknown> = {
      bodies: params.primaryTexts.map((t) => ({ text: t })),
      titles: params.headlines.map((t) => ({ text: t })),
      descriptions: params.descriptions.map((t) => ({ text: t })),
      call_to_action_types: [params.ctaType],
      link_urls: [{ website_url: params.websiteUrl, ...(params.displayLink ? { display_url: params.displayLink } : {}) }],
    };

    if (params.imageHash) {
      assetFeedSpec.images = [{ hash: params.imageHash }];
      assetFeedSpec.ad_formats = ["SINGLE_IMAGE"];
    } else if (params.videoId) {
      assetFeedSpec.videos = [
        {
          video_id: params.videoId,
          ...(params.thumbnailUrl ? { thumbnail_url: params.thumbnailUrl } : {}),
        },
      ];
      assetFeedSpec.ad_formats = ["SINGLE_VIDEO"];
    }

    creativeBody = {
      name: params.name,
      object_story_spec: { page_id: params.pageId },
      asset_feed_spec: assetFeedSpec,
    };
  } else {
    if (params.imageHash) {
      creativeBody = {
        name: params.name,
        object_story_spec: {
          page_id: params.pageId,
          link_data: {
            image_hash: params.imageHash,
            link: params.websiteUrl,
            message: params.primaryTexts[0] || "",
            name: params.headlines[0] || "",
            description: params.descriptions[0] || "",
            call_to_action: { type: params.ctaType },
            ...(params.displayLink ? { caption: params.displayLink } : {}),
          },
        },
      };
    } else {
      creativeBody = {
        name: params.name,
        object_story_spec: {
          page_id: params.pageId,
          video_data: {
            video_id: params.videoId,
            message: params.primaryTexts[0] || "",
            title: params.headlines[0] || "",
            link_description: params.descriptions[0] || "",
            call_to_action: { type: params.ctaType, value: { link: params.websiteUrl } },
            ...(params.thumbnailUrl ? { image_url: params.thumbnailUrl } : {}),
          },
        },
      };
    }
  }

  return metaPost(`/${adAccountId}/adcreatives`, accessToken, creativeBody);
}

export async function createAd(
  adAccountId: string,
  accessToken: string,
  params: {
    name: string;
    adSetId: string;
    creativeId: string;
    status: "ACTIVE" | "PAUSED";
  }
) {
  return metaPost(`/${adAccountId}/ads`, accessToken, {
    name: params.name,
    adset_id: params.adSetId,
    creative: { creative_id: params.creativeId },
    status: params.status,
  });
}

export async function getPages(accessToken: string) {
  const data = await metaGet("/me/accounts", accessToken, {
    fields: "id,name",
    limit: "100",
  });
  return data.data || [];
}
