# Meta Ads Bulk Uploader — Setup Tutorial

Use this as a script/outline for your walkthrough video.

---

## Part 1: Meta App Setup (MOST IMPORTANT — do this first)

Before you touch the uploader, you need a Meta app configured correctly. This is where most people get stuck.

### Step 1: Create a Meta App

1. Go to **developers.facebook.com/apps**
2. Click **Create App**
3. Select **Other** → **Business** type
4. Name it (e.g., "Ads API [Your Brand]")
5. Connect it to your Meta Business account
6. Click Create

### Step 2: Add the Marketing API

1. From the Dashboard, click **Add use cases** (or go to Use Cases)
2. Find **Create & manage ads** and add it
3. Go to Use Cases → Customize and confirm you see these permissions:
   - `ads_management`
   - `ads_read`
   - `business_management`
   - `pages_show_list`

### Step 3: Create a System User Token

This is the token the uploader uses to talk to Meta. It never expires.

1. Go to **business.facebook.com/settings**
2. Go to **Users → System Users**
3. Click **Add** → name it → set role to **Admin**
4. Click **Generate New Token**
5. Select your app
6. Check these permissions:
   - `ads_management`
   - `ads_read`
   - `business_management`
   - `pages_show_list`
   - `pages_read_engagement`
   - `public_profile`
7. Click **Generate Token**
8. **COPY THE TOKEN NOW** — you can't see it again

### Step 4: Assign Assets to System User

1. Still in System Users, click on your system user
2. Click **Assign Assets**
3. Ad Accounts → select yours → Full Control
4. Pages → select yours → Full Control

### Step 5: Add a Privacy Policy (required to publish)

1. In your Meta app, go to **App Settings → Basic**
2. Paste any URL in the **Privacy Policy URL** field
   - A Google Doc works fine (make it "Anyone with the link can view")
3. Save Changes

### Step 6: Test Your Use Case

1. Go to the **Testing** tab in your Meta app
2. Make sure "Create & manage ads with Marketing API" shows **Testing complete**
   - If not, open the Graph API Explorer and make any test call

### Step 7: PUBLISH THE APP ⚡

**This is the step everyone misses. Your app MUST be published to create ads.**

1. Go to the **Publish** tab
2. Click the **Publish** button (bottom right)
3. You should see "Your app was successfully published"

If you skip this step, you'll get: *"App is in development mode. It must be in public to create this ad."*

---

## Part 2: Deploy the Uploader on Replit

1. Go to Replit and click **Import from GitHub**
2. Paste the repo URL: `https://github.com/mikefutia/meta-ads-uploader`
3. Wait for it to install and build
4. Click **Run** — the app will start on port 3000

---

## Part 3: Configure the Uploader

1. Open the app and go to **Settings** (left sidebar)
2. Paste your System User token
3. Click "Fetch Ad Accounts" → select your ad account
4. Click "Fetch Pages" → select your Facebook page
5. Save

---

## Part 4: Upload Your First Batch

### Step 1: Upload Creatives
1. Go to the home page (Upload Ads)
2. Give your batch a name
3. Drag and drop your images/videos (JPG, PNG, WebP, MP4, MOV all work)
4. Click Upload

### Step 2: Set Ad Copy
1. Enter your primary text (add variations with "+ Add variation")
2. Enter your headlines
3. Enter descriptions (optional)
4. Set your website URL
5. Choose your CTA (Learn More, Shop Now, etc.)
6. Click Next

### Step 3: Select Campaign & Launch
1. Select your campaign from the dropdown
2. For the ad set, you have two options:
   - **Use existing** — pick an existing ad set (must be a standard ad set, not Dynamic Creative)
   - **Create new** — click "+ Create new ad set", pick a source ad set to copy settings from, name it, and create
3. Choose "Launch as paused" (recommended — review in Ads Manager first)
4. Click **Launch**
5. You'll see a success message with how many ads were created

### Step 4: Verify in Ads Manager
1. Go to your Meta Ads Manager
2. Find your campaign → ad set
3. Your ads should be there, processing or in review

---

## Troubleshooting

| Error | Fix |
|-------|-----|
| "App is in development mode" | Publish your Meta app (Part 1, Step 7) |
| "The type of file is not supported" | The uploader auto-converts WebP, but if you hit this, try JPG/PNG |
| "Dynamic Creative Ad Set allows at most one active ad" | Use "+ Create new ad set" instead of selecting the existing dynamic creative ad set |
| "Invalid Ad Set ID" | The ad set may have been deleted — re-select your campaign and ad set |
| Can't see ad accounts or pages | Assign assets to your System User (Part 1, Step 4) |
