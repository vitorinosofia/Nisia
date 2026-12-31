import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BriefcaseBusiness, Sparkles, Users } from 'lucide-react';
import { COMPANY_FOCUS_PLUM, CompanyShell } from '../../components/CompanyShell';
import { TALENTS } from '../../data/companyTalents';
import { supabase } from '../../lib/supabase';

const STAT_CARDS = [
  {
    code: '01',
    value: '248',
    label: 'Talentos encontrados',
    headerBg: 'bg-[#F78AD0]',
    icon: Users,
  },
  {
    code: '02',
    value: '12',
    label: 'Visitas ao seu perfil',
    headerBg: 'bg-[#9CC322]',
    icon: Sparkles,
  },
  {
    code: '03',
    value: '3',
    label: 'Vagas abertas',
    headerBg: 'bg-[#F47B20]',
    icon: BriefcaseBusiness,
  },
] as const;

export function CompanyDashboard() {
  const [activeJobs, setActiveJobs] = useState(0);
  const [applicationCount, setApplicationCount] = useState(0);
  const [jobs, setJobs] = useState<Array<{ id: string; title: string; status: string; candidates_count: number }>>([]);

  useEffect(() => {
    void (async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return;
      const { data: company } = await supabase
        .from('companies')
        .select('id')
        .eq('owner_id', auth.user.id)
        .maybeSingle();
      if (!company) return;
      const { data: companyJobs } = await supabase
        .from('company_jobs')
        .select('id,title,status,candidates_count')
        .eq('company_id', company.id)
        .order('created_at', { ascending: false });
      const rows = companyJobs ?? [];
      setJobs(rows);
      setActiveJobs(rows.filter((job) => job.status === 'Ativa').length);

      const { count } = await supabase
        .from('company_job_applications')
        .select('id', { count: 'exact', head: true })
        .in('job_id', rows.map((job) => job.id));
      setApplicationCount(count ?? 0);
    })();
  }, []);

  return (
    <CompanyShell title="Visão geral" active="dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {STAT_CARDS.map((stat) => {
          const Icon = stat.icon;
          return (
            <article
              key={stat.label}
              className="overflow-hidden rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA] flex flex-col"
            >
              <div
                className={`${stat.headerBg} border-b border-[#1F1F1F] px-4 py-2.5 flex items-center justify-between`}
              >
                <span className="text-[10px] font-extrabold uppercase tracking-[0.09em] text-[#251823]">
                  Métrica / {stat.code}
                </span>
                <span className="w-7 h-7 rounded-full bg-[#FFFDFA] border border-[#1F1F1F] inline-flex items-center justify-center">
                  <Icon className="w-3.5 h-3.5 text-[#251823]" aria-hidden="true" />
                </span>
              </div>
              <div className="p-5">
                <p className="text-[34px] font-extrabold leading-none text-[#251823]">
                  {stat.code === '01'
                    ? TALENTS.length
                    : stat.code === '02'
                      ? applicationCount
                      : activeJobs}
                </p>
                <p className="mt-2 text-xs font-bold text-[#57454F]">{stat.label}</p>
              </div>
            </article>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.55fr_1fr] gap-5">
        <section
          aria-labelledby="company-jobs-heading"
          className="overflow-hidden rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA]"
          id="vagas"
        >
          <div className="bg-[#F47B20] border-b border-[#1F1F1F] px-5 py-3.5 flex items-center justify-between gap-3">
            <h2 id="company-jobs-heading" className="text-base font-extrabold text-[#6B0F62]">
              Suas vagas
            </h2>
            <Link
              to="/empresas/vagas/nova"
              className={`text-xs font-extrabold text-[#251823] bg-[#FFFDFA] border border-[#1F1F1F] rounded-full px-3 py-1 inline-flex items-center gap-1 hover:bg-[#FAF6F0] ${COMPANY_FOCUS_PLUM}`}
            >
              <span>Nova vaga</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <ul className="p-5 space-y-3">
            {jobs.length === 0 ? (
              <li className="rounded-[14px] border border-[#1F1F1F] bg-[#FAF6F0] px-4 py-3.5 text-sm font-bold text-[#57454F]">
                Nenhuma vaga cadastrada.
              </li>
            ) : jobs.slice(0, 5).map((job) => (
              <li
                key={job.id}
                className="rounded-[14px] border border-[#1F1F1F] bg-[#FAF6F0] px-4 py-3.5 flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-[10px] bg-[#9CC322] border border-[#1F1F1F] flex items-center justify-center shrink-0">
                  <BriefcaseBusiness className="w-4 h-4 text-[#251823]" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-[#251823] truncate">{job.title}</p>
                  <p className="text-[11px] font-semibold text-[#57454F] mt-0.5">{job.candidates_count ?? 0} candidaturas</p>
                </div>
                <span
                  className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border border-[#1F1F1F] shrink-0 ${
                    job.status === 'Ativa'
                      ? 'bg-[#9CC322] text-[#251823]'
                      : 'bg-[#F78AD0] text-[#251823]'
                  }`}
                >
                  {job.status}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="company-matches-heading"
          className="overflow-hidden rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA]"
        >
          <div className="bg-[#6B0F62] border-b border-[#1F1F1F] px-5 py-3.5 flex items-center justify-between">
            <h2 id="company-matches-heading" className="text-base font-extrabold text-[#F78AD0]">
              Talentos compatíveis
            </h2>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#F78AD0]">
              Match
            </span>
          </div>

          <div className="p-5 space-y-3">
            {TALENTS.slice(0, 3).map((talent) => (
              <Link
                key={talent.id}
                to={`/empresas/talentos/${talent.id}`}
                aria-label={`${talent.name}, ${talent.role}, ${talent.match}% de compatibilidade`}
                className={`flex items-center gap-3 rounded-[14px] border border-[#1F1F1F] bg-[#FAF6F0] hover:bg-[#F4E7F1] p-3 transition-colors ${COMPANY_FOCUS_PLUM}`}
              >
                <div className="w-10 h-10 rounded-full bg-[#F78AD0] border border-[#1F1F1F] flex items-center justify-center text-xs font-extrabold text-[#251823] shrink-0">
                  {talent.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-[#251823] truncate">{talent.name}</p>
                  <p className="text-[11px] font-semibold text-[#57454F]">{talent.role}</p>
                </div>
                <span className="text-xs font-extrabold bg-[#9CC322] text-[#251823] border border-[#1F1F1F] rounded-full px-2.5 py-0.5 shrink-0">
                  {talent.match}%
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </CompanyShell>
  );
}