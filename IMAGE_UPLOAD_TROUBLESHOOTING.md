# Image Upload Troubleshooting

If images are not uploading, work through this checklist:

## ✓ Storage Bucket Setup

**Step 1: Verify Bucket Exists**
1. Go to Supabase Dashboard → **Storage**
2. You should see a bucket named `product_images`
3. If not, create it:
   - Click **New bucket**
   - Name: `product_images`
   - **Uncheck** "Private bucket" (make it PUBLIC)
   - Click **Create bucket**

**Step 2: Verify Bucket is Public**
1. Click on `product_images` bucket
2. The bucket name should NOT say "Private" next to it
3. If it does, delete and recreate as public bucket

**Step 3: Set Storage RLS Policies**
1. Click on `product_images` bucket
2. Go to **Policies** tab
3. Add these 4 policies:

**Policy 1: Public Read**
- Click **New policy** → **For custom expressions**
- Policy name: `Product images public read`
- Allowed operations: SELECT
- Target roles: Select both `anon` and `authenticated`
- Using expression: `true`
- Click **Review** → **Save policy**

**Policy 2: Authenticated Upload**
- Click **New policy** → **For custom expressions**
- Policy name: `Authenticated can upload product images`
- Allowed operations: INSERT
- Target roles: `authenticated`
- With check expression: `auth.role() = 'authenticated'`
- Click **Review** → **Save policy**

**Policy 3: Authenticated Update**
- Click **New policy** → **For custom expressions**
- Policy name: `Authenticated can update product images`
- Allowed operations: UPDATE
- Target roles: `authenticated`
- Using expression: `auth.role() = 'authenticated'`
- Click **Review** → **Save policy**

**Policy 4: Authenticated Delete**
- Click **New policy** → **For custom expressions**
- Policy name: `Authenticated can delete product images`
- Allowed operations: DELETE
- Target roles: `authenticated`
- Using expression: `auth.role() = 'authenticated'`
- Click **Review** → **Save policy**

## ✓ Authentication Check

Make sure you are logged in as an admin user:
1. Go to `http://localhost:5173/admin/login`
2. Log in with your admin email/password
3. The localStorage should show `sb-auth-token`
4. Only authenticated users can upload images

## ✓ Browser Console Check

If upload still fails:
1. Open browser DevTools (F12)
2. Go to **Console** tab
3. Try uploading an image
4. Look for error messages - copy them exactly
5. Common errors:
   - `"bucket not found"` → bucket doesn't exist
   - `"permission denied"` → policies not set correctly
   - `"unauthorized"` → not logged in
   - `"image too large"` → file > 5 MB

## ✓ File Format Check

Supported formats:
- ✓ JPEG (.jpg, .jpeg)
- ✓ PNG (.png)
- ✓ WebP (.webp)
- ✓ GIF (.gif)
- ✗ SVG, BMP, TIFF, etc. (not supported)

File size limit: **5 MB**

## ✓ Environment Variables

1. Check `.env` file exists in `Static_frontend` folder
2. Has these two lines:
   ```
   VITE_SUPABASE_URL=https://xxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=ey...
   ```
3. After changing `.env`, restart dev server: `npm run dev`
