-- Daddy's Martabak — Supabase schema + starter data
-- Run this whole file once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- Safe to re-run: tables use IF NOT EXISTS and seeds use ON CONFLICT DO NOTHING.

create table if not exists public.menu_items (
  id          text primary key,
  name        text not null,
  cat         text not null check (cat in ('sweet','savoury','special','indo')),
  price       numeric(10,2) not null default 0 check (price >= 0),
  desc_text   text not null default '',
  badge       text not null default '',
  icon        text not null default 'manis',
  img         text not null default '',
  available   boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists menu_items_sort_idx on public.menu_items (sort_order, name);

create table if not exists public.store_settings (
  id                 integer primary key default 1 check (id = 1),  -- single row
  announcement       text not null default '',
  min_preorder_days  integer not null default 7 check (min_preorder_days between 0 and 60),
  whatsapp           text not null default '',
  hours              text not null default '',
  pickup_note        text not null default '',
  updated_at         timestamptz not null default now()
);

-- Lock tables down: only the server (service role key) can read/write.
-- The public website reads the menu through the server's /api/menu endpoint.
alter table public.menu_items enable row level security;
alter table public.store_settings enable row level security;

-- Starter items (copied from menu-data.js; prices are EXAMPLES — edit them in /admin)
insert into public.menu_items (id, name, cat, price, desc_text, badge, icon, img, available, sort_order) values
  ('dubai-choc', 'Dubai Chocolate Martabak', 'special', 25, 'Fluffy martabak manis finished with chocolate, crunchy golden kunafa and pistachio.', 'Popular', 'dubai', '', true, 10),
  ('choc-peanut-cheese', 'Chocolate, Peanut & Cheese', 'sweet', 20, 'The Indonesian favourite: chocolate, crushed peanuts and grated cheese, finished with condensed milk.', 'Classic', 'manis', '', true, 20),
  ('manis-original', 'Martabak Manis (your toppings)', 'sweet', 18, 'Thick honeycomb-pored pancake, brushed with butter. Ask us about topping options.', '', 'pan', '', true, 30),
  ('telur-beef', 'Martabak Telur — Beef', 'savoury', 16, 'Crisp pastry filled with egg, beef and scallions, cut into squares. Served with acar and dipping sauce.', 'Savoury', 'telur', '', true, 40),
  ('indo-tempeh', 'Fresh Indonesian Tempeh', 'indo', 8, 'EXAMPLE item — replace with your real tempeh product and details.', 'Example', 'indo', '', true, 50),
  ('indo-sambal', 'Homemade Sambal Jar', 'indo', 10, 'EXAMPLE item — replace with your real sambal and details.', 'Example', 'indo', '', true, 60),
  ('indo-snacks', 'Indonesian Snacks & Kerupuk Pack', 'indo', 9, 'EXAMPLE item — replace with your real snacks and details.', 'Example', 'indo', '', true, 70),
  ('indo-bundle', 'Indonesian Pantry Bundle', 'indo', 12, 'EXAMPLE item — replace with your real pantry staples and details.', 'Example', 'indo', '', true, 80)
on conflict (id) do nothing;

insert into public.store_settings (id, announcement, min_preorder_days, whatsapp, hours, pickup_note)
values (1, 'Pre-order at least 1 week in advance · Christchurch, NZ · Order via Instagram DM', 7, '', '', '')
on conflict (id) do nothing;

-- Public photo bucket for item photos uploaded from /admin.
-- (Or create it in Dashboard → Storage → New bucket → name "item-photos" → tick "Public bucket".)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('item-photos', 'item-photos', true, 5242880,
        array['image/jpeg','image/png','image/webp','image/gif','image/heic','image/heif'])
on conflict (id) do update set public = true;
