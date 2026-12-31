alter table public.company_jobs
  add column if not exists company_name text not null default 'Empresa nísia',
  add column if not exists company_location text not null default '',
  add column if not exists company_website text not null default '';

drop policy if exists "Public can read companies with active jobs" on public.companies;
