# Meta Ads Bulk Uploader

Upload dozens of Facebook/Instagram ads in minutes instead of hours. Drag and drop your creatives, set your ad copy, pick a campaign, and launch — all through Meta's official API.

**Free tool built by [Scale AI](https://www.skool.com/scale-ai).**

## What It Does

- **Bulk creative upload** — drag & drop images and videos (auto-converts WebP to JPG)
- **Flexible ad copy** — multiple primary texts, headlines, and descriptions (Meta rotates them)
- **Campaign & ad set picker** — select from your live Meta campaigns
- **Create new ad sets** — copy targeting/budget from an existing ad set
- **Custom thumbnails** — upload thumbnails for video ads
- **16 CTA options** — Shop Now, Learn More, Sign Up, etc.
- **Launch as paused or active** — review in Ads Manager before going live
- **Upload history** — track past batches and their status

## Quick Start (Replit)

1. Click **Import from GitHub** in Replit
2. Paste this repo URL
3. Replit will auto-install dependencies and set up PostgreSQL
4. Go to the **Settings** page in the app
5. Paste your Meta System User token (see setup guide below)
6. Select your ad account and page
7. Start uploading ads!

## Quick Start (Local)

```bash
# Clone the repo
git clone https://github.com/mikefutia/meta-ads-uploader.git
cd meta-ads-uploader

# Install dependencies
npm install

# Set up your database
echo 'DATABASE_URL=postgresql://user@localhost:5432/meta_ads_uploader' > .env.local
npm run db:push

# Build and run
npm run build
npm run start -- -p 3000
```

Open http://localhost:3000 and go to Settings to configure your Meta token.

## ⚠️ IMPORTANT: Meta App Setup

**Your Meta app MUST be published (Live mode) to create ads.** This is the #1 setup issue.

See **[META-APP-SETUP.md](./META-APP-SETUP.md)** for the full step-by-step guide.

**Quick version:**
1. Go to [developers.facebook.com/apps](https://developers.facebook.com/apps/)
2. Create an app → Business type → connect to your Business
3. Add "Create & manage ads" use case
4. Create a System User token with `ads_management`, `ads_read`, `business_management`, `pages_show_list` permissions
5. Add a Privacy Policy URL in App Settings → Basic (a Google Doc works)
6. **Publish the app** (Publish tab → Publish button)
7. Paste the token in the uploader's Settings page

## Tech Stack

- Next.js 16 + React 19
- Tailwind CSS 4
- PostgreSQL + Drizzle ORM
- Meta Marketing API v22.0

## Support

Questions? Join [Scale AI on Skool](https://www.skool.com/scale-ai).
