import { pgTable, serial, text, timestamp, boolean, jsonb, integer } from "drizzle-orm/pg-core";

export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  metaAccessToken: text("meta_access_token").notNull(),
  selectedAdAccountId: text("selected_ad_account_id"),
  selectedAdAccountName: text("selected_ad_account_name"),
  selectedPageId: text("selected_page_id"),
  selectedPageName: text("selected_page_name"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const uploadBatches = pgTable("upload_batches", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  campaignId: text("campaign_id"),
  campaignName: text("campaign_name"),
  adSetId: text("ad_set_id"),
  adSetName: text("ad_set_name"),
  primaryTexts: jsonb("primary_texts").$type<string[]>().default([]),
  headlines: jsonb("headlines").$type<string[]>().default([]),
  descriptions: jsonb("descriptions").$type<string[]>().default([]),
  ctaType: text("cta_type").default("LEARN_MORE"),
  websiteUrl: text("website_url"),
  displayLink: text("display_link"),
  launchAsPaused: boolean("launch_as_paused").default(true),
  enhancementsEnabled: boolean("enhancements_enabled").default(false),
  adSetMode: text("ad_set_mode").default("single"),
  status: text("status").default("draft"), // draft, uploading, complete, error
  adsCreated: integer("ads_created").default(0),
  adsErrored: integer("ads_errored").default(0),
  errorLog: jsonb("error_log").$type<string[]>().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const creatives = pgTable("creatives", {
  id: serial("id").primaryKey(),
  batchId: integer("batch_id").references(() => uploadBatches.id).notNull(),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(), // image or video
  mimeType: text("mime_type").notNull(),
  filePath: text("file_path").notNull(), // local path or object storage key
  fileSize: integer("file_size").notNull(),
  thumbnailPath: text("thumbnail_path"), // for videos
  adName: text("ad_name"), // auto-generated from filename
  metaAdId: text("meta_ad_id"), // returned after creation
  metaCreativeId: text("meta_creative_id"),
  status: text("status").default("pending"), // pending, uploading, created, error
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
