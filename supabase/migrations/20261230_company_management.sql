create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null default '',
  tagline text not null default '',
  about text not null default '',
  sector text not null default '',
  size text not null default '',
  location text not null default '',
  website text not null default '',
  culture_highlights jsonb not null default '[]'::jsonb,
  hiring_areas jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id)
);

create table if not exists public.company_jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  title text not null,
  description text not null default '',
  area text not null default '',
  seniority text not null default '',
  work_model text not null default '',
  location text not null default '',
  status text not null default 'Rascunho'
    check (status in ('Ativa', 'Rascunho')),
  candidates_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.company_messages (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  talent_id text not null,
  talent_name text not null default '',
  subject text not null default '',
  message text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.company_job_applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.company_jobs(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  resume_id uuid,
  cover_message text not null default '',
  status text not null default 'Recebida'
    check (status in ('Recebida', 'Em análise', 'Entrevista', 'Não selecionada')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (job_id, user_id)
);

alter table public.companies enable row level security;
alter table public.company_jobs enable row level security;
alter table public.company_messages enable row level security;
alter table public.company_job_applications enable row level security;

create policy "Anyone can read active company jobs"
  on public.company_jobs for select
  using (status = 'Ativa');

create policy "Companies can read their own profile"
  on public.companies for select
  using (auth.uid() = owner_id);

create policy "Companies can create their own profile"
  on public.companies for insert
  with check (auth.uid() = owner_id);

create policy "Companies can update their own profile"
  on public.companies for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Companies can manage their own jobs"
  on public.company_jobs for all
  using (
    exists (
      select 1 from public.companies
      where public.companies.id = company_jobs.company_id
        and public.companies.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.companies
      where public.companies.id = company_jobs.company_id
        and public.companies.owner_id = auth.uid()
    )
  );

create policy "Companies can manage their own messages"
  on public.company_messages for all
  using (
    exists (
      select 1 from public.companies
      where public.companies.id = company_messages.company_id
        and public.companies.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.companies
      where public.companies.id = company_messages.company_id
        and public.companies.owner_id = auth.uid()
    )
  );

create policy "Candidates can create their own applications"
  on public.company_job_applications for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Candidates can read their own applications"
  on public.company_job_applications for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Companies can read applications for their jobs"
  on public.company_job_applications for select
  to authenticated
  using (
    exists (
      select 1
      from public.company_jobs
      join public.companies on public.companies.id = company_jobs.company_id
      where company_jobs.id = company_job_applications.job_id
        and public.companies.owner_id = auth.uid()
    )
  );
