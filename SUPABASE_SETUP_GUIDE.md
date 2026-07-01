# Supabase Setup Guide

This guide walks you through setting up Supabase for the Catalog CMS Static Frontend.

## Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign up or log in
3. Click **New project**
4. Enter a project name (e.g., `catalog-cms`)
5. Set a database password
6. Choose your region (closest to your users)
7. Click **Create new project** and wait

## Step 2: Run the Database Schema SQL

1. Once your project is created, go to **SQL Editor**
2. Click **New query**
3. Copy the entire contents of `supabase-setup.sql` from this folder
4. Paste it into the SQL editor
5. Click **Run** or press `Ctrl+Enter`
6. Confirm all the schema tables and policies were created

## Step 3: Create the Storage Bucket for Product Images

Storage buckets must be created through the dashboard UI:

1. Go to **Storage** in the left sidebar
2. Click **New bucket**
3. Name it: `product_images`
4. Uncheck "Private bucket" to make it **public**
5. Click **Create bucket**

## Step 4: Set Storage Bucket Policies

After creating the bucket, set up Row Level Security policies:

1. Click on `product_images` bucket
2. Go to the **Policies** tab
3. Click **New policy** (or create from template)
4. Add the following policies:

### Policy 1: Public Read
```
Policy name: Product images public read
Allowed operations: SELECT
Target roles: anon, authenticated
Using expression: true
```

### Policy 2: Authenticated Upload
```
Policy name: Authenticated can upload product images
Allowed operations: INSERT
Target roles: authenticated
With check expression: auth.role() = 'authenticated'
```

### Policy 3: Authenticated Update
```
Policy name: Authenticated can update product images
Allowed operations: UPDATE
Target roles: authenticated
Using expression: auth.role() = 'authenticated'
```

### Policy 4: Authenticated Delete
```
Policy name: Authenticated can delete product images
Allowed operations: DELETE
Target roles: authenticated
Using expression: auth.role() = 'authenticated'
```

## Step 5: Get Your API Keys

1. Go to **Settings** → **API**
2. Copy:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - **Anon key** (starts with `eyJ...`)
3. Save these for the next step

## Step 6: Configure Environment Variables

1. In the `Static_frontend` folder, copy `.env.example` to `.env` (if not already done)
2. Fill in your Supabase credentials:

```bash
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## Step 7: Create Admin User

1. Go to **Authentication** → **Users**
2. Click **Invite user**
3. Enter an admin email (e.g., `admin@example.com`)
4. Click **Invite**
5. Supabase will send an email with a reset password link
6. Click the link and set a password

## Step 8: Test Locally

```bash
npm install
npm run dev
```

Visit `http://localhost:5173/admin/login` and log in with the email/password you created.

## Step 9: Deploy to Vercel or Netlify

### Vercel
1. Import the `Static_frontend` folder
2. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Deploy

### Netlify
1. Set base directory to `Static_frontend`
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Add the same environment variables
5. Deploy

## Troubleshooting

**Q: Getting "Missing Supabase environment variables" error**
- Check that `.env` file exists in `Static_frontend` folder
- Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are correct
- Restart dev server after changing `.env`

**Q: Images not uploading**
- Verify the `product_images` bucket exists and is public
- Check storage policies are correctly set
- Ensure your admin user is authenticated

**Q: Products not showing up**
- Run the SQL schema script again
- Check Row Level Security policies on tables
- Verify data is inserted into database

**Q: Login not working**
- Confirm you created an admin user in Authentication
- Check the email/password are correct
- Verify authentication policies allow sign-in
