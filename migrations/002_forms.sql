-- DRAKUTA forms tables (projects, developer profiles, contact requests)

-- Developer profiles (from drakuta-developer.html wizard)
create table if not exists public.developer_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  profile_data jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists developer_profiles_user_id_idx on public.developer_profiles (user_id);

-- Client projects (from drakuta-client.html build form)
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  genre text,
  title text not null,
  description text,
  timeline text,
  budget_value integer,
  budget_label text,
  contact_name text,
  contact_email text not null,
  contact_phone text,
  company text,
  refs text,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists projects_user_id_idx on public.projects (user_id);

-- Contact / call requests (from connect modal, request a call forms)
create table if not exists public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text,
  source text,
  created_at timestamptz not null default now()
);
