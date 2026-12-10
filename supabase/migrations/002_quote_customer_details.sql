alter table public.quotes
  add column if not exists business_name text,
  add column if not exists address text;
