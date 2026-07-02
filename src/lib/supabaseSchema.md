# Supabase Schema Notes

Tables expected by the frontend:

## categories
- id uuid primary key default gen_random_uuid()
- name text not null
- enabled boolean not null default true
- created_at timestamptz default now()
- updated_at timestamptz default now()

## products
- id uuid primary key default gen_random_uuid()
- name text not null
- category_id uuid references categories(id) on delete set null
- category_ids uuid[] not null default '{}'::uuid[]
- description text
- price numeric not null default 0
- mrp numeric not null default 0
- unit text
- image_url text
- active boolean not null default true
- featured boolean not null default false
- search_tags text
- created_at timestamptz default now()
- updated_at timestamptz default now()

## about_page
- id uuid primary key default gen_random_uuid()
- title text not null
- subtitle text
- hero_note text
- sections jsonb not null default '[]'::jsonb
- faqs jsonb not null default '[]'::jsonb
- badges jsonb not null default '[]'::jsonb
- updated_at timestamptz default now()

## admin_users
Recommended approach: do not create a custom credentials table.
Use Supabase Auth for admin sign-in and restrict write access via RLS.

## storage bucket
- product-images
- public bucket can be enabled if you want direct product image URLs

## RLS outline
Public users:
- select from categories where enabled = true
- select from products where active = true
- select from about_page

Product category handling:
- `category_id` is the primary/first category for legacy compatibility.
- `category_ids` stores one or more category ids for multi-category products and filtering.

Authenticated admin users:
- full read/write on categories, products, about_page

Use auth users or a role claim to distinguish admins.
