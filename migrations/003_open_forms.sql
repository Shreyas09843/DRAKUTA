-- Open (no-auth) form submission tables
-- Run this after 002_forms.sql

-- Developer applications (from drakuta-developer.html wizard, no login required)
create table if not exists public.developer_applications (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  profile_data jsonb not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create index if not exists developer_applications_email_idx on public.developer_applications (email);
create index if not exists developer_applications_status_idx on public.developer_applications (status);

-- Project submissions (from drakuta-client.html build form, no login required)
create table if not exists public.project_submissions (
  id uuid primary key default gen_random_uuid(),
  genre text,
  title text not null,
  description text,
  timeline text,
  budget_value integer,
  budget_label text,
  contact_name text not null,
  contact_email text not null,
  contact_phone text,
  company text,
  refs text,
  notes text,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create index if not exists project_submissions_email_idx on public.project_submissions (contact_email);
create index if not exists project_submissions_status_idx on public.project_submissions (status);
