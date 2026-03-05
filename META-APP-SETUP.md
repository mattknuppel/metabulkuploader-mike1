# Meta App Setup Guide

This guide walks you through creating and configuring a Meta (Facebook) app so the Meta Ads Bulk Uploader can create ads on your behalf.

## Prerequisites

- A Meta Business account (business.facebook.com)
- An ad account connected to your business
- A Facebook Page connected to your business
- Admin access to all of the above

## Step 1: Create a Meta App

1. Go to [Meta for Developers](https://developers.facebook.com/apps/)
2. Click **Create App**
3. Select **Other** for the use case, then **Business** as the app type
4. Name it something like "Ads API [Your Brand]"
5. Connect it to your Business account
6. Click **Create App**

## Step 2: Add the Marketing API Use Case

1. From your app's Dashboard, click **Add use cases**
2. Find **Create & manage ads** (Marketing API) and add it
3. Go to **Use cases → Customize** and confirm these permissions are listed:
   - `ads_management` (required — lets you create ads)
   - `ads_read` (required — lets you read campaigns/ad sets)
   - `business_management` (required — lets you access ad accounts)
   - `pages_show_list` (required — lets you select your Page)
   - `pages_read_engagement` (optional but recommended)

## Step 3: Create a System User Token

This gives you a non-expiring token (recommended over user tokens which expire).

1. Go to [Business Settings](https://business.facebook.com/settings/)
2. Navigate to **Users → System Users**
3. Click **Add** to create a new system user (or use an existing one)
4. Set the role to **Admin**
5. Click **Generate New Token**
6. Select your app (e.g., "Ads API [Your Brand]")
7. Check these permissions:
   - `ads_management`
   - `ads_read`
   - `business_management`
   - `pages_show_list`
   - `pages_read_engagement`
   - `public_profile`
8. Click **Generate Token**
9. **Copy the token immediately** — you won't be able to see it again
10. This token never expires

## Step 4: Assign Assets to System User

Your system user needs access to your ad account and page.

1. Still in Business Settings → System Users
2. Click on your system user
3. Click **Assign Assets**
4. Under **Ad Accounts**, select your ad account and grant **Full Control**
5. Under **Pages**, select your page and grant **Full Control**

## Step 5: Add a Privacy Policy

Meta requires a privacy policy URL before you can publish your app.

1. In your Meta app dashboard, go to **App settings → Basic**
2. In the **Privacy policy URL** field, paste a link to any privacy policy
   - A Google Doc works fine for internal tools (just set sharing to "Anyone with the link")
   - It just needs to be a valid, accessible URL
3. Click **Save Changes**

## Step 6: Publish Your App

Your app must be in Live mode to create ads — even for your own account.

1. Go to **Testing** in the left sidebar
2. Make sure "Create & manage ads with Marketing API" shows **Testing complete**
   - If not, click **Open Graph API Explorer** and make a test API call
3. Go to **Publish** in the left sidebar
4. Click the **Publish** button in the bottom right
5. Confirm when prompted

You should see "Your app was successfully published."

## Step 7: Configure the Uploader

1. Open the Meta Ads Bulk Uploader app
2. Go to the **Settings** page
3. Paste your System User token
4. Select your ad account from the dropdown
5. Select your Facebook Page from the dropdown
6. Save settings

You're ready to upload ads!

## Troubleshooting

**"App is in development mode"** — Your app isn't published yet. Follow Step 6.

**"Invalid Ad Set ID"** — The ad set you selected may have been deleted or belongs to a different ad account. Re-select your campaign and ad set.

**Can't see your ad account** — Make sure the system user has been assigned access to the ad account (Step 4).

**Can't see your page** — Make sure the system user has been assigned access to the page (Step 4).

**Token not working** — Verify your token at the [Access Token Debugger](https://developers.facebook.com/tools/debug/accesstoken/). Check that it shows the correct App ID and required scopes.
