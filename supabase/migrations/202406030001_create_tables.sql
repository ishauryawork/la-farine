-- La Farine Bakery - Database Schema
-- Migration 001: Create all tables

-- 1. Profiles (extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  full_name text,
  phone text,
  address_line1 text,
  address_line2 text,
  city text,
  state text,
  pincode text,
  is_admin boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

-- 2. Products
create table if not exists public.products (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  slug text unique not null,
  description text,
  category text not null,
  price_cents integer not null,
  image_url text,
  is_available boolean default true,
  is_featured boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.products enable row level security;

-- 3. Orders
create table if not exists public.orders (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete set null,
  status text default 'pending' check (status in ('pending','confirmed','preparing','out_for_delivery','delivered','cancelled')),
  subtotal_cents integer not null,
  delivery_fee_cents integer default 0,
  total_cents integer not null,
  payment_status text default 'pending' check (payment_status in ('pending','paid','failed','refunded')),
  razorpay_order_id text,
  razorpay_payment_id text,
  delivery_address text,
  delivery_city text,
  delivery_pincode text,
  delivery_phone text,
  delivery_notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.orders enable row level security;

-- 4. Order Items
create table if not exists public.order_items (
  id uuid default gen_random_uuid() primary key,
  order_id uuid references public.orders(id) on delete cascade not null,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  quantity integer not null default 1,
  unit_price_cents integer not null,
  created_at timestamptz default now()
);

alter table public.order_items enable row level security;

-- 5. Blog Posts
create table if not exists public.blog_posts (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  slug text unique not null,
  excerpt text,
  content text not null,
  author text default 'La Farine Bakery',
  image_url text,
  published boolean default false,
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.blog_posts enable row level security;

-- 6. Hours
create table if not exists public.hours (
  id uuid default gen_random_uuid() primary key,
  day_name text not null,
  open_time text not null,
  close_time text not null,
  is_closed boolean default false,
  sort_order integer default 0
);

alter table public.hours enable row level security;

-- 7. Testimonials
create table if not exists public.testimonials (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  role text,
  content text not null,
  rating integer default 5 check (rating >= 1 and rating <= 5),
  image_url text,
  is_visible boolean default true,
  created_at timestamptz default now()
);

alter table public.testimonials enable row level security;

-- 8. Gallery
create table if not exists public.gallery (
  id uuid default gen_random_uuid() primary key,
  title text,
  category text,
  image_url text not null,
  sort_order integer default 0,
  is_visible boolean default true,
  created_at timestamptz default now()
);

alter table public.gallery enable row level security;

-- 9. Contact Messages
create table if not exists public.contact_messages (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  email text not null,
  subject text,
  message text not null,
  is_read boolean default false,
  created_at timestamptz default now()
);

alter table public.contact_messages enable row level security;

-- 10. Newsletter Subscribers
create table if not exists public.newsletter_subscribers (
  id uuid default gen_random_uuid() primary key,
  email text unique not null,
  is_active boolean default true,
  subscribed_at timestamptz default now()
);

alter table public.newsletter_subscribers enable row level security;

-- 11. Rewards Members
create table if not exists public.rewards_members (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  points integer default 0,
  tier text default 'bronze' check (tier in ('bronze','silver','gold')),
  joined_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.rewards_members enable row level security;

-- 12. Rewards Transactions
create table if not exists public.rewards_transactions (
  id uuid default gen_random_uuid() primary key,
  member_id uuid references public.rewards_members(id) on delete cascade not null,
  points integer not null,
  type text not null check (type in ('earn','redeem')),
  description text,
  created_at timestamptz default now()
);

alter table public.rewards_transactions enable row level security;

-- 13. Site Settings
create table if not exists public.site_settings (
  id uuid default gen_random_uuid() primary key,
  key text unique not null,
  value jsonb not null,
  updated_at timestamptz default now()
);

alter table public.site_settings enable row level security;

-- Indexes
create index if not exists idx_products_category on public.products(category);
create index if not exists idx_products_slug on public.products(slug);
create index if not exists idx_orders_user on public.orders(user_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_order_items_order on public.order_items(order_id);
create index if not exists idx_blog_posts_slug on public.blog_posts(slug);
create index if not exists idx_blog_posts_published on public.blog_posts(published);
create index if not exists idx_gallery_category on public.gallery(category);
create index if not exists idx_rewards_members_user on public.rewards_members(user_id);
