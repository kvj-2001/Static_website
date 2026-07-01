# Static Frontend Catalog CMS

This folder is a standalone React application.

It does not import code from:
- the main `frontend` app
- the Java backend
- any other folder in this workspace

## Purpose

This app is intentionally simplified.

Public users can:
- open the homepage
- browse products
- search products
- filter by category
- read the About page

Public users cannot:
- add items to cart
- checkout
- pay
- book delivery

Admin can:
- manage categories
- manage products
- manage the About page

## Data Mode

This app uses Supabase for:
- PostgreSQL data storage
- email/password admin authentication
- image storage in Supabase Storage bucket
- browser-safe public reads and authenticated admin writes

This keeps the project deployable on Vercel or Netlify without a separate Java backend.

## Supabase Setup

Follow the detailed setup guide: [SUPABASE_SETUP_GUIDE.md](SUPABASE_SETUP_GUIDE.md)

**Quick Summary:**

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Run the SQL schema from `supabase-setup.sql` in the Supabase SQL editor
3. Create a storage bucket named `product_images` (public) via the dashboard
4. Create an admin user in Supabase Authentication
5. Copy `.env.example` to `.env` and fill in your Supabase credentials
6. Test locally with `npm run dev`
7. Deploy to Vercel or Netlify

**Important:** The storage bucket and some policies must be set up through the Supabase dashboard UI, not via SQL.

## Row Level Security

The included SQL script creates these rules:
- public users can read categories
- public users can read products
- public users can read the About page
- authenticated users can create, update, and delete categories
- authenticated users can create, update, and delete products
- authenticated users can update the About page

If you want stricter admin-only access later, add user-role checks in Supabase policies.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

## Deploy To Vercel

1. Import this `Static_frontend` folder as the project root.
2. Set build command to `npm run build`.
3. Set output directory to `dist`.
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in project environment variables.

## Deploy To Netlify

1. Set base directory to `Static_frontend` if deploying from the workspace root.
2. Set build command to `npm run build`.
3. Set publish directory to `dist`.
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in site environment variables.

For SPA routing, add a fallback rule if your host does not infer it automatically.

Suggested fallback:

```text
/*    /index.html   200
```

## Important Note About Databases

A pure browser app should not connect directly to MySQL using database credentials.

Supabase is the correct fit here because it provides a protected hosted database plus auth for a static frontend.

## Dependencies

This standalone app uses:
- `react`
- `react-dom`
- `react-router-dom`
- `vite`
- `@supabase/supabase-js`

## Admin Login

Admin login now uses Supabase Authentication with email/password.

Create your admin user in Supabase Auth, then log in at `/admin/login`.

## Pages

- `/` Home
- `/products` Product catalog and search
- `/about` About page
- `/admin/login` Admin login
- `/admin` Admin dashboard
