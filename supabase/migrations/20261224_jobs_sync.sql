alter table public.jobs
  add column if not exists external_id text,
  add column if not exists source_name text,
  add column if not exists apply_url text,
  add column if not exists category text,
  add column if not exists posted_at timestamptz,
  add column if not exists last_seen_at timestamptz default now();

create unique index if not exists jobs_external_id_unique
  on public.jobs (external_id)
  where external_id is not null;

create index if not exists jobs_last_seen_at_idx
  on public.jobs (last_seen_at desc);