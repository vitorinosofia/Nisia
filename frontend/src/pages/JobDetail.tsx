import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, BriefcaseBusiness, Clock, MapPin, UserRound } from 'lucide-react';
import {
  ApplicationTimelineCard,
  type StageHistoryEntry,
  type StageScheduleItem,
} from '../components/ApplicationTimelineCard';
import { supabase } from '../lib/supabase';
import { savePendingRedirect } from '../lib/pendingRedirect';

interface InternalJob {
  id: string;
  title: string;
  description: string;
  area: string;
  seniority: string;
  work_model: string;
  location: string;
  status: string;
  company_name: string;
  company_location: string;
  company_website: string;
  salary_range?: string | null;
  schedule_info?: string | null;
  culture_summary?: string | null;
  nice_to_have?: string | null;
  selection_stages?: string[] | null;
  stage_schedule?: StageScheduleItem[] | null;
}

interface UserApplication {
  id: string;
  status: string;
  cover_message: string | null;
  created_at: string;
  updated_at: string | null;
  stage_history: StageHistoryEntry[] | null;
  feedback_note: string | null;
}

export function JobDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<InternalJob | null>(null);
  const [application, setApplication] = useState<UserApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [coverMessage, setCoverMessage] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;

    void (async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('company_jobs')
        .select(
          'id,title,description,area,seniority,work_model,location,status,company_name,company_location,company_website,salary_range,schedule_info,culture_summary,nice_to_have,selection_stages,stage_schedule',
        )
        .eq('id', id)
        .eq('status', 'Ativa')
        .maybeSingle();

      if (!active) return;

      if (error || !data) {
        setJob(null);
        setLoading(false);
        return;
      }

      const loadedJob = data as unknown as InternalJob;
      setJob(loadedJob);

      const { data: auth } = await supabase.auth.getUser();
      if (auth.user && active) {
        const { data: appRow } = await supabase
          .from('company_job_applications')
          .select('id,status,cover_message,created_at,updated_at,stage_history,feedback_note')
          .eq('job_id', loadedJob.id)
          .eq('user_id', auth.user.id)
          .maybeSingle();

        if (appRow && active) {
          const typedApp = appRow as unknown as UserApplication;
          setApplication(typedApp);
          if (typedApp.cover_message) {
            setCoverMessage(typedApp.cover_message);
          }
        }
      }

      setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, [id]);

  async function handleApply(event: FormEvent) {
    event.preventDefault();
    if (!job) return;

    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      const pending = {
        pathname: `/vagas/detalhes/${job.id}`,
        state: { coverMessage },
      };
      savePendingRedirect(pending);
      navigate('/entrar', { state: { from: pending } });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const { data: resume } = await supabase
        .from('resumes')
        .select('id')
        .eq('user_id', auth.user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      const nowIso = new Date().toISOString();
      const trimmedMessage = coverMessage.trim();

      const { data: savedApp, error } = await supabase
        .from('company_job_applications')
        .upsert(
          {
            job_id: job.id,
            user_id: auth.user.id,
            resume_id: resume?.id ?? null,
            cover_message: trimmedMessage,
            status: application?.status ?? 'Recebida',
            updated_at: nowIso,
          },
          { onConflict: 'job_id,user_id' },
        )
        .select('id,status,cover_message,created_at,updated_at,stage_history,feedback_note')
        .maybeSingle();

      if (error) throw error;

      const fallbackHistory: StageHistoryEntry[] =
        application?.stage_history && application.stage_history.length > 0
          ? application.stage_history
          : [{ stage: application?.status ?? 'Recebida', at: application?.created_at ?? nowIso }];

      const nextApp: UserApplication = (savedApp as unknown as UserApplication | null) ?? {
        id: application?.id ?? `${job.id}-${auth.user.id}`,
        status: application?.status ?? 'Recebida',
        cover_message: trimmedMessage,
        created_at: application?.created_at ?? nowIso,
        updated_at: nowIso,
        stage_history: fallbackHistory,
        feedback_note: application?.feedback_note ?? null,
      };

      setApplication({
        ...nextApp,
        stage_history:
          nextApp.stage_history && nextApp.stage_history.length > 0
            ? nextApp.stage_history
            : fallbackHistory,
      });

      setFeedback({
        type: 'ok',
        text: 'Candidatura enviada. A empresa poderá ver seu currículo e perfil.',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Não foi possível enviar sua candidatura.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="pt-10 text-sm font-bold text-[#57454F]">Carregando vaga...</p>;
  }

  if (!job) {
    return (
      <div className="pt-10 max-w-[800px] mx-auto space-y-4">
        <h1 className="text-3xl font-extrabold text-[#251823]">Vaga não encontrada</h1>
        <p className="text-sm text-[#57454F]">
          Ela pode ter sido removida, encerrada ou ainda estar em rascunho.
        </p>
        <Link to="/vagas" className="nisia-btn-primary inline-flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Voltar para vagas
        </Link>
      </div>
    );
  }

  const companyName = job.company_name || 'Empresa nísia';

  return (
    <div className="pt-8 sm:pt-12 pb-10 space-y-6">
      <Link
        to="/vagas"
        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#6B0F62] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" /> Voltar para vagas
      </Link>

      <header className="overflow-hidden rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA]">
        <div className="bg-[#F47B20] border-b border-[#1F1F1F] px-5 sm:px-7 py-4">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-[#251823]">
            {job.area} · {job.status}
          </p>
        </div>
        <div className="p-5 sm:p-7 space-y-3">
          <h1 className="text-[32px] sm:text-[46px] font-extrabold text-[#251823] leading-[1.05]">
            {job.title}
          </h1>
          <p className="text-sm font-bold text-[#57454F] inline-flex items-center gap-2">
            <BriefcaseBusiness className="w-4 h-4 text-[#6B0F62]" />
            {companyName}
          </p>
          <p className="text-sm font-semibold text-[#57454F] inline-flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#6B0F62]" />
            {job.location || 'Local não informado'}
          </p>
          {job.schedule_info && (
            <p className="text-sm font-semibold text-[#57454F] inline-flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#6B0F62]" />
              {job.schedule_info}
            </p>
          )}
          {job.salary_range && (
            <p className="text-sm font-extrabold text-[#354707]">{job.salary_range}</p>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-5">
        <section className="rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA] p-5 sm:p-7 space-y-4">
          <h2 className="text-xl font-extrabold text-[#251823]">Sobre a vaga</h2>
          <p className="whitespace-pre-wrap text-sm leading-[1.65] text-[#57454F]">
            {job.description || 'A empresa ainda não adicionou uma descrição detalhada.'}
          </p>

          {job.nice_to_have && (
            <div className="pt-3 border-t border-[#DACECA] space-y-1">
              <h3 className="text-sm font-extrabold text-[#251823]">
                Desejáveis / diferenciais (não eliminatórios)
              </h3>
              <p className="whitespace-pre-wrap text-sm text-[#57454F]">{job.nice_to_have}</p>
            </div>
          )}

          {job.culture_summary && (
            <div className="pt-3 border-t border-[#DACECA] space-y-1">
              <h3 className="text-sm font-extrabold text-[#251823]">Cultura e ritmo do time</h3>
              <p className="whitespace-pre-wrap text-sm text-[#57454F]">{job.culture_summary}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            <span className="rounded-full border border-[#1F1F1F] bg-[#EFF5D7] px-3 py-1 text-xs font-extrabold text-[#354707]">
              {job.seniority}
            </span>
            <span className="rounded-full border border-[#1F1F1F] bg-[#F4E7F1] px-3 py-1 text-xs font-extrabold text-[#251823]">
              {job.work_model}
            </span>
          </div>
        </section>

        <aside className="h-fit rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <UserRound className="w-4 h-4 text-[#6B0F62]" />
            <h2 className="text-sm font-extrabold text-[#251823]">Candidatar-se</h2>
          </div>
          <form onSubmit={handleApply} className="space-y-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-extrabold text-[#251823]">Mensagem para a empresa</span>
              <textarea
                rows={5}
                value={coverMessage}
                onChange={(event) => setCoverMessage(event.target.value)}
                placeholder="Apresente brevemente seu interesse e experiência..."
                className="nisia-input text-sm resize-y"
              />
            </label>
            {feedback && (
              <p
                role="status"
                className={`rounded-[12px] border px-3 py-2 text-xs font-bold ${
                  feedback.type === 'ok'
                    ? 'border-[#354707]/30 bg-[#EFF5D7] text-[#354707]'
                    : 'border-[#8E213C]/30 bg-[#FCE9EB] text-[#8E213C]'
                }`}
              >
                {feedback.text}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="nisia-btn-primary w-full disabled:opacity-50"
            >
              {submitting
                ? 'Enviando...'
                : application
                  ? 'Atualizar candidatura'
                  : 'Enviar candidatura'}
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </form>
        </aside>
      </div>

      {application && (
        <ApplicationTimelineCard
          stages={job.selection_stages ?? []}
          stageSchedule={job.stage_schedule ?? []}
          currentStatus={application.status || 'Recebida'}
          appliedAt={application.created_at}
          updatedAt={application.updated_at}
          stageHistory={application.stage_history ?? []}
          feedbackNote={application.feedback_note}
        />
      )}
    </div>
  );
}