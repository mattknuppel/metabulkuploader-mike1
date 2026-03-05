# Meta Ads Bulk Uploader

## Overview
A Next.js 16 application for bulk uploading Meta (Facebook) ads. Uses the Meta Marketing API v22.0.

## Tech Stack
- **Framework**: Next.js 16.1.6 (Turbopack)
- **Language**: TypeScript
- **Database**: PostgreSQL (Replit built-in, via Drizzle ORM)
- **Styling**: Tailwind CSS v4
- **Runtime**: Node.js 22

## Project Structure
- `src/` - Application source code (App Router)
- `src/db/schema.ts` - Drizzle database schema (settings, upload_batches, creatives)
- `src/lib/meta-api.ts` - Meta Marketing API integration
- `src/lib/get-settings.ts` - Settings helper
- `src/app/api/` - API routes (settings, batch, launch, meta endpoints)
- `drizzle.config.ts` - Drizzle Kit configuration
- `public/` - Static assets

## Key Features
- Two ad set modes:
  - **Single**: One standard ad set, all ads inside it, first text variation only
  - **Per Creative**: One dynamic creative ad set per creative, supports multiple text variations via asset_feed_spec
- Settings persist (access token, ad account, Facebook page)
- Upload history tracking
- Auto-converts unsupported image formats (webp, bmp, tiff) to jpeg
- Budget handling: expired lifetime budgets fall back to $11/day default

## Key Commands
- `npm run dev` - Development server
- `npm run build` - Production build
- `npm run start -- -p 5000` - Production server on port 5000
- `npm run db:push` - Push database schema changes

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection string (auto-configured by Replit)

## Workflow
- **Start application**: `npm run start -- -p 5000` (webview, port 5000)
