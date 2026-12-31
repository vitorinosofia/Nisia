import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BriefcaseBusiness, Clock, MapPin, Users } from 'lucide-react';
import { COMPANY_FOCUS_PLUM, CompanyShell } from '../../components/CompanyShell';
import { useActiveCompany } from '../../hooks/useActiveCompany';
import { supabase } from '../../lib/supabase';

interface CompanyJobView {
  id: string;
  title: string;
  location: string;
  salary_range: string | null;
  schedule_info: string | null;
  candidates_count: number;
  description: string;
  status: 'Ativa' | 'Rascunho';
}

export function CompanyJobs() {
  const { company, loading: companyLoading, errorMsg: companyError } = useActiveCompany();
  const [jobs, setJobs] = useState<CompanyJobView[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (companyLoading) return;
    if (!company) {
      setJobs([]);
      setLoading(false);
      return;
    }

    let active = true;
    void (async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('company_jobs')
        .select('id,title,location,salary_range,schedule_info,candidates_count,description,status')
        .eq('company_id', company.id)
        .order('created_at', { ascending: false });

      if (!active) return;
      if (error) setErrorMsg(error.message);
      else setJobs((data as CompanyJobView[]) ?? []);
      setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, [company, companyLoading]);

  const combinedError = companyError || errorMsg;

  return (
    <CompanyShell title="Minhas vagas" active="jobs">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <p className="text-sm font-bold text-[#57454F]">
          {jobs.length} {jobs.length === 1 ? 'vaga cadastrada' : 'vagas cadastradas'} na sua conta
          empresarial
        </p>

        <Link to="/empresas/vagas/nova" className={`nisia-btn-primary ${COMPANY_FOCUS_PLUM}`}>
          <span>Publicar nova vaga</span>
          <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {loading || companyLoading ? (
          <p className="md:col-span-2 xl:col-span-3 text-sm font-bold text-[#57454F]">
            Carregando vagas...
          </p>
        ) : combinedError ? (
          <p
            role="alert"
            className="md:col-span-2 xl:col-span-3 rounded-[14px] border border-[#8E213C]/30 bg-[#FCE9EB] p-4 text-sm font-bold text-[#8E213C]"
          >
            {combinedError}
          </p>
        ) : jobs.length === 0 ? (
          <p className="md:col-span-2 xl:col-span-3 rounded-[14px] border border-[#DACECA] bg-[#FFFDFA] p-5 text-sm font-bold text-[#57454F]">
            Nenhuma vaga cadastrada. Publique a primeira vaga para ela aparecer para as candidatas.
          </p>
        ) : (
          jobs.map((job, index) => {
            const count = job.candidates_count ?? 0;

            return (
              <article
                key={job.id}
                className="overflow-hidden rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA] flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`${['bg-[#F47B20]', 'bg-[#9CC322]', 'bg-[#F78AD0]'][index % 3]} border-b border-[#1F1F1F] px-5 py-3.5 flex items-center justify-between`}
                  >
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1F1F1F]">
                      Vaga / {String(index + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-[#1F1F1F] ${
                        job.status === 'Ativa'
                          ? 'bg-[#FFFDFA] text-[#251823]'
                          : 'bg-[#32112D] text-[#FFFDFA]'
                      }`}
                    >
                      {job.status}
                    </span>
                  </div>

                  <div className="p-5 space-y-2">
                    <h2 className="text-lg font-extrabold text-[#6B0F62] leading-snug">
                      {job.title}
                    </h2>
                    <p className="text-xs font-semibold text-[#57454F] inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{job.location}</span>
                    </p>
                    {job.schedule_info && (
                      <p className="text-xs text-[#57454F] flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{job.schedule_info}</span>
                      </p>
                    )}
                    {job.salary_range && (
                      <p className="text-xs font-bold text-[#354707]">{job.salary_range}</p>
                    )}
                    <Link
                      to={`/empresas/vagas/${job.id}/candidaturas`}
                      className={`text-xs font-extrabold text-[#6B0F62] hover:underline flex items-center gap-1.5 pt-1 rounded-[6px] ${COMPANY_FOCUS_PLUM}`}
                    >
                      <Users className="w-3.5 h-3.5 text-[#6B0F62]" aria-hidden="true" />
                      <span>
                        {count} {count === 1 ? 'candidatura recebida' : 'candidaturas recebidas'} —
                        ver inscritas
                      </span>
                    </Link>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 flex flex-col gap-2">
                  <Link
                    to={`/empresas/vagas/${job.id}/candidaturas`}
                    className={`nisia-btn-primary w-full justify-center text-xs ${COMPANY_FOCUS_PLUM}`}
                  >
                    <Users className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Ver inscritas ({count})</span>
                  </Link>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/empresas/vagas/${job.id}`}
                      className={`nisia-btn-secondary w-full justify-center text-xs ${COMPANY_FOCUS_PLUM}`}
                    >
                      Editar vaga
                    </Link>
                    <Link
                      to="/empresas/talentos"
                      className={`nisia-btn-secondary w-full justify-center text-xs ${COMPANY_FOCUS_PLUM}`}
                    >
                      <BriefcaseBusiness className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Talentos compatíveis</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </CompanyShell>
  );
}