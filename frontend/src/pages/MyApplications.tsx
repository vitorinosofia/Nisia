import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, BriefcaseBusiness, MapPin } from 'lucide-react';
import {
  ApplicationTimelineCard,
  type StageHistoryEntry,
  type StageScheduleItem,
} from '../components/ApplicationTimelineCard';
import { supabase } from '../lib/supabase';

interface AppliedJobRow {
  id: string;
  job_id: string;
  status: string;
  cover_message: string | null;
  created_at: string;
  updated_at: string | null;
  stage_history: StageHistoryEntry[] | null;
  feedback_note: string | null;
  job: {
    id: string;
    title: string;
    company_name: string | null;
    location: string | null;
    work_model: string | null;
    seniority: string | null;
    selection_stages: string[] | null;
    stage_schedule: StageScheduleItem[] | null;
    status: string | null;
  } | null;
}

export function MyApplications() {
  const [rows, setRows] = useState<AppliedJobRow[]>([]);
  const [filter, setFilter] = useState<'todas' | 'andamento' | 'encerradas'>('todas');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    void (async () => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const { data: auth } = await supabase.auth.getUser();
        if (!auth.user) {
          setErrorMsg('Entre na sua conta para acompanhar suas candidaturas.');
          setLoading(false);
          return;
        }

        const { data: apps, error: appsError } = await supabase
          .from('company_job_applications')
          .select('id,job_id,status,cover_message,created_at,updated_at,stage_history,feedback_note')
          .eq('user_id', auth.user.id)
          .order('created_at', { ascending: false });

        if (appsError) throw appsError;
        const appList = (apps ?? []) as Array<Record<string, unknown>>;

        const jobIds = Array.from(
          new Set(appList.map((a) => String(a.job_id ?? '')).filter(Boolean)),
        );

        let jobsById: Record<string, AppliedJobRow['job']> = {};
        if (jobIds.length > 0) {
          const { data: jobsData } = await supabase
            .from('company_jobs')
            .select(
              'id,title,company_name,location,work_model,seniority,selection_stages,stage_schedule,status',
            )
            .in('id', jobIds);

          if (Array.isArray(jobsData)) {
            jobsById = Object.fromEntries(
              (jobsData as Array<AppliedJobRow['job']>)
                .filter((j): j is NonNullable<AppliedJobRow['job']> => Boolean(j?.id))
                .map((j) => [j.id, j]),
            );
          }
        }

        const mapped: AppliedJobRow[] = appList.map((row) => {
          const jid = String(row.job_id ?? '');
          return {
            id: String(row.id),
            job_id: jid,
            status: String(row.status || 'Recebida'),
            cover_message: (row.cover_message as string | null) ?? null,
            created_at: String(row.created_at ?? new Date().toISOString()),
            updated_at: (row.updated_at as string | null) ?? null,
            stage_history: (row.stage_history as StageHistoryEntry[] | null) ?? null,
            feedback_note: (row.feedback_note as string | null) ?? null,
            job: jobsById[jid] ?? null,
          };
        });

        if (active) setRows(mapped);
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : 'Não foi possível carregar suas candidaturas.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (filter === 'encerradas') {
      return rows.filter((r) => r.status === 'Recusada' || r.job?.status === 'Concluída');
    }
    if (filter === 'andamento') {
      return rows.filter((r) => r.status !== 'Recusada' && r.job?.status !== 'Concluída');
    }
    return rows;
  }, [rows, filter]);

  return (
    <div className="pt-8 sm:pt-12 pb-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/vagas"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#6B0F62] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar para vagas
        </Link>

        <div className="flex items-center gap-2">
          {(
            [
              ['todas', 'Todas'],
              ['andamento', 'Em andamento'],
              ['encerradas', 'Encerradas'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-full border border-[#1F1F1F] px-3.5 py-1.5 text-xs font-extrabold ${
                filter === key
                  ? 'bg-[#6B0F62] text-[#FFFDFA]'
                  : 'bg-[#FFFDFA] text-[#251823]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <header className="overflow-hidden rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA]">
        <div className="bg-[#9CC322] border-b border-[#1F1F1F] px-5 sm:px-7 py-3.5">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-[#251823]">
            Acompanhamento de processos
          </p>
        </div>
        <div className="p-5 sm:p-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[30px] sm:text-[42px] font-extrabold text-[#251823] leading-[1.05]">
              Minhas candidaturas
            </h1>
            <p className="mt-2 text-sm text-[#57454F]">
              Veja as fases de cada vaga, datas registradas e retornos das empresas.
            </p>
          </div>
          <span className="rounded-full border border-[#1F1F1F] bg-[#FAF6F0] px-4 py-1.5 text-xs font-extrabold text-[#251823]">
            {rows.length} {rows.length === 1 ? 'inscrição' : 'inscrições'}
          </span>
        </div>
      </header>

      {loading ? (
        <p className="text-sm font-bold text-[#57454F]">Carregando suas candidaturas...</p>
      ) : errorMsg ? (
        <div
          role="alert"
          className="rounded-[16px] border border-[#8E213C]/30 bg-[#FCE9EB] p-5 text-sm font-bold text-[#8E213C]"
        >
          {errorMsg}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA] p-7 text-center space-y-3">
          <p className="text-base font-extrabold text-[#251823]">
            Nenhuma candidatura encontrada nesse filtro.
          </p>
          <Link to="/vagas" className="nisia-btn-primary inline-flex items-center gap-2 text-xs">
            <span>Explorar vagas abertas</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="rounded-[22px] border border-[#1F1F1F] bg-[#FFFDFA] p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-extrabold text-[#251823]">
                      {item.job?.title || 'Vaga Nísia'}
                    </h2>
                    <span className="rounded-full border border-[#1F1F1F] bg-[#EFF5D7] px-3 py-0.5 text-xs font-extrabold text-[#354707]">
                      {item.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#57454F]">
                    <span className="inline-flex items-center gap-1.5">
                      <BriefcaseBusiness className="w-3.5 h-3.5 text-[#6B0F62]" />
                      {item.job?.company_name || 'Empresa parceira'}
                    </span>
                    {item.job?.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#6B0F62]" />
                        {item.job.location}
                      </span>
                    )}
                  </div>
                </div>

                <Link
                  to={`/vagas/detalhes/${item.job_id}`}
                  className="nisia-btn-secondary text-xs inline-flex items-center gap-1.5"
                >
                  <span>Ver vaga</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <ApplicationTimelineCard
                stages={item.job?.selection_stages ?? []}
                stageSchedule={item.job?.stage_schedule ?? []}
                currentStatus={item.status}
                appliedAt={item.created_at}
                updatedAt={item.updated_at}
                stageHistory={item.stage_history ?? []}
                feedbackNote={item.feedback_note}
              />
            </article>
          ))}
        </div>
      )}
    </div>
  );
}