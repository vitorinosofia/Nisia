create policy "Public can read companies with active jobs"
  on public.companies for select
  to authenticated, anon
  using (
    exists (
      select 1
      from public.company_jobs
      where company_jobs.company_id = companies.id
        and company_jobs.status = 'Ativa'
    )
  );

create policy "Companies can read profiles of applicants"
  on public.profiles for select
  to authenticated
  using (
    exists (
      select 1
      from public.company_job_applications
      join public.company_jobs on company_jobs.id = company_job_applications.job_id
      join public.companies on public.companies.id = company_jobs.company_id
      where company_job_applications.user_id = profiles.id
        and public.companies.owner_id = auth.uid()
    )
  );

create policy "Companies can read resumes of applicants"
  on public.resumes for select
  to authenticated
  using (
    exists (
      select 1
      from public.company_job_applications
      join public.company_jobs on company_jobs.id = company_job_applications.job_id
      join public.companies on public.companies.id = company_jobs.company_id
      where company_job_applications.resume_id = resumes.id
        and public.companies.owner_id = auth.uid()
    )
  );
