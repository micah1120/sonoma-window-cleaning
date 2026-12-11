-- Run once in Supabase → SQL → New query (paste entire file → Run).
-- Creates the quotes table and optional customer columns for the Vercel /api/quote handler.

create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  customer_name text not null,
  phone text not null,
  email text not null,
  service_area text not null,
  comments text,
  service_id text not null,
  service_label text not null,
  quote_total integer not null,
  quote_total_high integer,
  quote_display text not null,
  line_items jsonb not null default '[]'::jsonb,
  estimate_input jsonb not null default '{}'::jsonb
);

alter table public.quotes enable row level security;

grant select, insert, update, delete on table public.quotes to service_role;

create index if not exists quotes_created_at_idx on public.quotes (created_at desc);
create index if not exists quotes_email_idx on public.quotes (email);

alter table public.quotes
  add column if not exists business_name text,
  add column if not exists address text;