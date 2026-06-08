-- La Farine Bakery - RLS Policies
-- Migration 002: Enable row-level security policies

-- Profiles: users can read/update own profile, admins can read all
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Admins can view all profiles"
  on public.profiles for select
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

-- Products: public read, admin write
create policy "Anyone can view available products"
  on public.products for select
  using (true);

create policy "Admins can insert products"
  on public.products for insert
  with check (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

create policy "Admins can update products"
  on public.products for update
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

create policy "Admins can delete products"
  on public.products for delete
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

-- Orders: users can view own orders, admins can view all
create policy "Users can view own orders"
  on public.orders for select
  using (auth.uid() = user_id);

create policy "Users can insert own orders"
  on public.orders for insert
  with check (auth.uid() = user_id);

create policy "Users can update own orders"
  on public.orders for update
  using (auth.uid() = user_id);

create policy "Admins can view all orders"
  on public.orders for select
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

create policy "Admins can update all orders"
  on public.orders for update
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

-- Order items: users can view own, admins can view all
create policy "Users can view own order items"
  on public.order_items for select
  using (
    exists (select 1 from public.orders where id = order_id and user_id = auth.uid())
  );

create policy "Users can insert own order items"
  on public.order_items for insert
  with check (
    exists (select 1 from public.orders where id = order_id and user_id = auth.uid())
  );

create policy "Admins can view all order items"
  on public.order_items for select
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

-- Blog posts: public read published, admin write
create policy "Anyone can view published posts"
  on public.blog_posts for select
  using (published = true);

create policy "Admins can view all posts"
  on public.blog_posts for select
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

create policy "Admins can insert posts"
  on public.blog_posts for insert
  with check (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

create policy "Admins can update posts"
  on public.blog_posts for update
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

create policy "Admins can delete posts"
  on public.blog_posts for delete
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

-- Hours: public read, admin write
create policy "Anyone can view hours"
  on public.hours for select
  using (true);

create policy "Admins can manage hours"
  on public.hours for all
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

-- Testimonials: public read visible, admin write
create policy "Anyone can view visible testimonials"
  on public.testimonials for select
  using (is_visible = true);

create policy "Admins can view all testimonials"
  on public.testimonials for select
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

create policy "Admins can manage testimonials"
  on public.testimonials for all
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

-- Gallery: public read visible, admin write
create policy "Anyone can view visible gallery"
  on public.gallery for select
  using (is_visible = true);

create policy "Admins can view all gallery"
  on public.gallery for select
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

create policy "Admins can manage gallery"
  on public.gallery for all
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

-- Contact messages: insert for anyone (captcha later), admin read
create policy "Anyone can submit contact messages"
  on public.contact_messages for insert
  with check (true);

create policy "Admins can view contact messages"
  on public.contact_messages for select
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

create policy "Admins can update contact messages"
  on public.contact_messages for update
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

-- Newsletter: anyone can subscribe
create policy "Anyone can subscribe"
  on public.newsletter_subscribers for insert
  with check (true);

create policy "Admins can view subscribers"
  on public.newsletter_subscribers for select
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

-- Rewards members: user can view own, admin view all
create policy "Users can view own rewards"
  on public.rewards_members for select
  using (auth.uid() = user_id);

create policy "Admins can view all rewards"
  on public.rewards_members for select
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

create policy "Admins can update rewards"
  on public.rewards_members for update
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

-- Rewards transactions: user can view own, admin view all
create policy "Users can view own reward transactions"
  on public.rewards_transactions for select
  using (
    exists (select 1 from public.rewards_members where id = member_id and user_id = auth.uid())
  );

create policy "Admins can view all reward transactions"
  on public.rewards_transactions for select
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

-- Site settings: public read, admin write
create policy "Anyone can view site settings"
  on public.site_settings for select
  using (true);

create policy "Admins can manage site settings"
  on public.site_settings for all
  using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );
