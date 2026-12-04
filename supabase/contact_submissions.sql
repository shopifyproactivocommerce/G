-- ─────────────────────────────────────────────────────────────────────────────
--  Contact form submissions: run once in Supabase → SQL Editor → New query → Run
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists public.contact_submissions (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  first_name  text not null check (char_length(first_name) between 1 and 80),
  last_name   text not null check (char_length(last_name) between 1 and 80),
  company     text check (company is null or char_length(company) <= 160),
  email       text not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  interest    text not null check (char_length(interest) <= 100),
  message     text not null check (char_length(message) between 1 and 5000),
  consent     boolean not null check (consent),
  status      text not null default 'new' check (status in ('new', 'read', 'replied', 'archived')),
  ip_hash     text,          -- one-way hash, used only for rate limiting (no raw IPs stored)
  user_agent  text,
  page_url    text
);

create index if not exists contact_submissions_created_at_idx on public.contact_submissions (created_at desc);
create index if not exists contact_submissions_rate_limit_idx on public.contact_submissions (ip_hash, created_at desc);

-- Security: Row Level Security ON with NO policies = nobody can read or write
-- through the public (anon/publishable) API. Only the server function, using the
-- secret/service-role key, can insert and read rows.
alter table public.contact_submissions enable row level security;
revoke all on table public.contact_submissions from anon, authenticated;

comment on table public.contact_submissions is 'Website Contact form submissions (written by /api/contact on Vercel).';
