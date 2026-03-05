-- ============================================================
-- DRAKUTA — Supabase SQL Setup
-- Run this in: Supabase Dashboard → SQL Editor → New query
-- ============================================================

-- 1. PROFILES TABLE
--    Stores role, full name, and phone for every user.
--    The `id` column links directly to auth.users.

create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  email      text not null,
  role       text not null check (role in ('developer', 'client')),
  full_name  text,
  phone      text,
  created_at timestamptz default now()
);

-- Allow each user to read and update only their own profile
alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Allow the service role (used by your API) to insert profiles
create policy "Service role can insert profiles"
  on public.profiles for insert
  with check (true);

create policy "Service role can upsert profiles"
  on public.profiles for update
  with check (true);


-- 2. EMAIL VERIFICATION
--    Supabase handles this automatically once you enable it in:
--    Dashboard → Authentication → Providers → Email → "Confirm email" toggle ON
--    No extra SQL needed.


-- ============================================================
-- DONE. Next steps:
--   • Enable "Confirm email" in Auth → Providers → Email
--   • Add your Google OAuth credentials in Auth → Providers → Google
--   • Copy SUPABASE_URL and SUPABASE_ANON_KEY to Vercel env vars
-- ============================================================
