# Hero Background Image Setup Guide

This guide explains how to set up and use dynamic hero background images for your NEOMART pages.

## Overview

The system allows you to:
- Store hero background image URLs in a Supabase table
- Load images dynamically without code changes
- Support different images for different pages (home, pricing, contact, etc.)
- Update images anytime by just changing the database record

## Implementation Files

The following files have been created for this feature:

1. **`code/supabase/migrations/create_hero_backgrounds.sql`** - Database table schema
2. **`code/src/lib/hero.ts`** - Utility functions for fetching/updating images
3. **`code/src/components/HeroSection.tsx`** - Reusable hero component
4. **`code/src/pages/Home.tsx`** - Updated to use HeroSection component

## Step 1: Create the Database Table

### Option A: Using Supabase Dashboard (Recommended)

1. Go to your [Supabase Dashboard](https://app.supabase.com)
2. Select your project: `weydztqinhqkyjmspqsu`
3. Click **SQL Editor** on the left sidebar
4. Click **New Query**
5. Copy and paste the SQL from `code/supabase/migrations/create_hero_backgrounds.sql`
6. Click **Run** to execute the query

The table will be created with:
- **Columns**: `id`, `page_name`, `image_url`, `is_active`, `created_at`, `updated_at`
- **Default pages**: home, pricing, contact (all with `is_active = true`)

### Option B: Using SQL CLI (Optional)

```bash
# If you have supabase CLI installed
supabase db push
```

## Step 2: Create Storage Bucket (For Uploading Images)

1. Go to your Supabase Dashboard
2. Click **Storage** on the left sidebar
3. Click **Create a new bucket**
4. Name it: `hero-backgrounds`
5. Make it **Public** so images are accessible
6. Click **Create bucket**

## Step 3: Upload Your Hero Background Image

1. In Supabase Storage, open the `hero-backgrounds` bucket
2. Click **Upload file** and select your image
3. Once uploaded, click the image to view it
4. Copy the **public URL** (e.g., `https://weydztqinhqkyjmspqsu.supabase.co/storage/v1/object/public/hero-backgrounds/hero-image.jpg`)

## Step 4: Update the Database with Image URL

1. Go to Supabase **Table Editor**
2. Select the `hero_backgrounds` table
3. Find the row with `page_name = 'home'`
4. Update the `image_url` column with your uploaded image URL
5. Make sure `is_active` is set to `true`

Example:
```
page_name: home
image_url: https://weydztqinhqkyjmspqsu.supabase.co/storage/v1/object/public/hero-backgrounds/hero-home.jpg
is_active: true
```

## Step 5: Verify It Works

1. The Home page (`/`) should now display your hero background image
2. The image will load dynamically from Supabase
3. Check browser console (F12) for any errors

## Using the HeroSection Component

To add a hero section to other pages:

```jsx
import HeroSection from '@/components/HeroSection';
import { useLanguage } from '@/contexts/LanguageContext';

export default function MyPage() {
  const { t } = useLanguage();

  return (
    <HeroSection
      pageName="pricing"  // Must match a page_name in the database
      title={t('Arabic Title', 'English Title')}
      description={t('Arabic Description', 'English Description')}
      primaryButtonText={t('Arabic Button', 'English Button')}
      primaryButtonLink="/request"
      secondaryButtonText={t('Secondary', 'Secondary')}
      secondaryButtonLink="/pricing"
      overlayOpacity={0.3}      // 0-1, controls image visibility
      gradientOpacity={0.85}    // 0-1, controls gradient overlay
    />
  );
}
```

## Utility Functions

### Get Hero Background URL

```typescript
import { getHeroBackground } from '@/lib/hero';

const imageUrl = await getHeroBackground('home');
```

### Update Hero Background URL

```typescript
import { updateHeroBackground } from '@/lib/hero';

const success = await updateHeroBackground('home', 'https://new-image-url.jpg');
```

### Get All Hero Backgrounds (Admin Use)

```typescript
import { getAllHeroBackgrounds } from '@/lib/hero';

const backgrounds = await getAllHeroBackgrounds();
```

## Customizing Opacity

The HeroSection component has two opacity controls:

- **`overlayOpacity`** (default: 0.3) - Controls how visible the background image is
  - 0 = completely transparent (image fully visible)
  - 1 = completely opaque (image hidden)

- **`gradientOpacity`** (default: 0.85) - Controls the white gradient overlay
  - Lower = more transparent gradient, darker background shows through
  - Higher = more opaque gradient, lighter overall appearance

## Troubleshooting

### Image Not Loading?
1. Check if the image URL is correct and accessible
2. Make sure the bucket is **Public**
3. Check browser console (F12) for CORS errors
4. Verify the database table exists and has the correct URL

### Still Showing Empty Background?
1. Check if `is_active = true` in the database
2. Make sure the page name matches exactly (case-sensitive)
3. Try refreshing the page (Ctrl+Shift+R for hard refresh)

### Getting Database Errors?
1. Make sure Supabase URL and keys are set correctly in `.env`
2. Check if the `hero_backgrounds` table was created successfully
3. Verify RLS (Row Level Security) policies allow public read access

## Environment Variables

Make sure your `.env` file has:

```env
VITE_SUPABASE_URL=https://weydztqinhqkyjmspqsu.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key_here (if different)
```

## Next Steps

Once set up, you can:
1. Add more pages to the `hero_backgrounds` table
2. Use the HeroSection component on other pages (Contact, Pricing, etc.)
3. Create an admin panel to manage hero images without database access
4. Add real-time updates using Supabase subscriptions

---

**Questions?** Check the utility functions in `code/src/lib/hero.ts` or contact support.
