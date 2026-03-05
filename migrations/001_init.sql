-- DRAKUTA initial schema (no Supabase)

create table if not exists public.users (
  id uuid primary key,
  email text not null unique,
  password_hash text,
  role text not null check (role in ('developer', 'client')),
  full_name text,
  phone text,
  google_sub text unique,
  created_at timestamptz not null default now()
);

create index if not exists users_email_idx on public.users (email);
create index if not exists users_google_sub_idx on public.users (google_sub);

