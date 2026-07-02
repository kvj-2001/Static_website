create extension if not exists pgcrypto;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  enabled boolean not null default true,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  category_ids uuid[] not null default '{}'::uuid[],
  name text not null,
  description text not null default '',
  price numeric(10, 2) not null default 0,
  mrp numeric(10, 2) not null default 0,
  unit text not null default '',
  image_url text not null default '',
  active boolean not null default true,
  featured boolean not null default false,
  search_tags text not null default '',
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.products
  add column if not exists category_ids uuid[] not null default '{}'::uuid[];

update public.products
set category_ids = case
  when coalesce(array_length(category_ids, 1), 0) = 0 and category_id is not null then array[category_id]
  else category_ids
end;

create table if not exists public.about_page (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'About Our Store',
  subtitle text not null default '',
  hero_note text not null default '',
  sections jsonb not null default '[]'::jsonb,
  faqs jsonb not null default '[]'::jsonb,
  badges jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.about_page enable row level security;

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
on public.categories
for select
to anon, authenticated
using (true);

drop policy if exists "Authenticated can manage categories" on public.categories;
create policy "Authenticated can manage categories"
on public.categories
for all
to authenticated
using (true)
with check (true);

drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
on public.products
for select
to anon, authenticated
using (true);

drop policy if exists "Authenticated can manage products" on public.products;
create policy "Authenticated can manage products"
on public.products
for all
to authenticated
using (true)
with check (true);

drop policy if exists "Public can read about page" on public.about_page;
create policy "Public can read about page"
on public.about_page
for select
to anon, authenticated
using (true);

drop policy if exists "Authenticated can manage about page" on public.about_page;
create policy "Authenticated can manage about page"
on public.about_page
for all
to authenticated
using (true)
with check (true);

-- Insert test about page
insert into public.about_page (title, subtitle, hero_note)
select 'About Our Store',
       'Tell customers what makes your store special, what you stock, and why they should trust your catalog.',
       'Update this note from the admin dashboard to control the home page supporting message.'
where not exists (select 1 from public.about_page);

-- Insert test categories (only if none exist)
insert into public.categories (name, enabled)
select 'Electronics', true
where not exists (select 1 from public.categories where name = 'Electronics')
union all
select 'Home & Kitchen', true
where not exists (select 1 from public.categories where name = 'Home & Kitchen')
union all
select 'Books', true
where not exists (select 1 from public.categories where name = 'Books');

-- Insert test products with placeholder images (only if none exist)
insert into public.products (category_id, category_ids, name, description, price, mrp, unit, image_url, active, featured, search_tags)
select 
  (select id from public.categories where name = 'Electronics' limit 1),
  array[(select id from public.categories where name = 'Electronics' limit 1), (select id from public.categories where name = 'Home & Kitchen' limit 1)],
  'Wireless Headphones',
  'Premium quality wireless headphones with noise cancellation and 30-hour battery life.',
  2999,
  3999,
  'piece',
  'https://placekitten.com/400/300',
  true,
  true,
  'headphones, audio, wireless, earbuds'
where not exists (select 1 from public.products where name = 'Wireless Headphones')
union all
select
  (select id from public.categories where name = 'Home & Kitchen' limit 1),
  array[(select id from public.categories where name = 'Home & Kitchen' limit 1)],
  'Stainless Steel Water Bottle',
  'Durable, eco-friendly water bottle keeps drinks cold for 24 hours or hot for 12 hours.',
  599,
  899,
  'piece',
  'https://placekitten.com/400/300?image=2',
  true,
  true,
  'water bottle, drinkware, steel, eco'
where not exists (select 1 from public.products where name = 'Stainless Steel Water Bottle')
union all
select
  (select id from public.categories where name = 'Books' limit 1),
  array[(select id from public.categories where name = 'Books' limit 1)],
  'The Midnight Library',
  'A speculative fiction novel about infinite possibilities and second chances. Perfect for readers who love thought-provoking stories.',
  349,
  499,
  'piece',
  'https://placekitten.com/400/300?image=3',
  true,
  false,
  'book, fiction, novel, bestseller'
where not exists (select 1 from public.products where name = 'The Midnight Library')
union all
select
  (select id from public.categories where name = 'Electronics' limit 1),
  array[(select id from public.categories where name = 'Electronics' limit 1), (select id from public.categories where name = 'Home & Kitchen' limit 1)],
  'USB-C Fast Charger',
  '65W USB-C charger compatible with laptops, phones, and tablets. Compact design for travel.',
  1299,
  1799,
  'piece',
  'https://placekitten.com/400/300?image=4',
  true,
  false,
  'charger, USB-C, fast charge, portable'
where not exists (select 1 from public.products where name = 'USB-C Fast Charger');
