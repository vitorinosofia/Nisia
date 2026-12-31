create or replace function public.sync_company_job_application_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.company_jobs
  set candidates_count = (
    select count(*)
    from public.company_job_applications
    where company_job_applications.job_id = coalesce(new.job_id, old.job_id)
  ),
  updated_at = now()
  where id = coalesce(new.job_id, old.job_id);
  return coalesce(new, old);
end;
$$;

drop trigger if exists sync_company_job_application_count_insert on public.company_job_applications;
create trigger sync_company_job_application_count_insert
after insert or delete or update on public.company_job_applications
for each row execute function public.sync_company_job_application_count();
