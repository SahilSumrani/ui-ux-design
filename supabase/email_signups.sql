-- Run this in the SQL Editor of the Supabase project connected to ui-ux-design.
-- The application writes through its server-side PostgreSQL connection.

create table if not exists public.email_signups (
  email text primary key,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  constraint email_signups_email_not_empty check (length(btrim(email)) > 0),
  constraint email_signups_email_lowercase check (email = lower(email)),
  constraint email_signups_email_length check (length(email) <= 254)
);

alter table public.email_signups enable row level security;

-- Browser visitors cannot read or write signup records through the Data API.
-- The Vercel server function connects with STORAGE_URL and writes server-side.
revoke all on table public.email_signups from public, anon, authenticated;

-- Retain administrative server-role access if the Supabase service role is used.
grant all on table public.email_signups to service_role;
