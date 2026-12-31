import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Heart,
  Link2,
  Mail,
  MapPin,
  MessageSquare,
  Send,
  Sparkles,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { COMPANY_FOCUS_PLUM, CompanyShell } from '../../components/CompanyShell';
import { type StageAssessmentConfig } from '../../components/ApplicationTimelineCard';
import { supabase } from '../../lib/supabase';
import { buildMatchSummary } from '../../utils/candidateMatch';

interface JobSummary {
  id: string;
  title: string;
  company_name?: string | null;
  area: string | null;
  location: string | null;
  seniority: string | null;
  description: string | null;
  selection_stages?: string[] | null;
  stage_assessments?: Record<string, StageAssessmentConfig> | null;
  status: string;
}

interface ApplicationItem {
  id: string;
  job_id: string;
  user_id: string;
  message: string | null;
  status: string;
  rejection_notified_at?: string | null;
  created_at: string;
  candidate_name: string;
  initials: string;
  candidate_email: string | null;
  candidate_headline: string | null;
  candidate_level: string | null;
  candidate_location: string | null;
  candidate_bio: string | null;
  candidate_linkedin: string | null;
  candidate_portfolio: string | null;
  resume_file_name: string | null;
  resume_signed_url: string | null;
  resume_text: string | null;
  skills: string[];
  matchScore: number;
  completedTracksCount: number;
}

const DEFAULT_STAGES = ['Recebida', 'Compatibilidade de currículo', 'Entrevista', 'Proposta'];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'NC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

function extractStringArray(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof raw === 'string' && raw.trim()) {
    return raw
      .split(/[,;|]/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function buildGmailComposeUrl(params: {
  to?: string | string[];
  subject: string;
  body: string;
}): string {
  const search = new URLSearchParams({
    view: 'cm',
    fs: '1',
    su: params.subject,
    body: params.body,
  });

  const recipients = Array.isArray(params.to)
    ? params.to.map((email) => email.trim()).filter(Boolean)
    : params.to
      ? [params.to.trim()].filter(Boolean)
      : [];

  if (recipients.length > 0) {
    search.set('to', recipients.join(','));
  }

  return `https://mail.google.com/mail/?${search.toString()}`;
}

export function CompanyJobApplications() {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<JobSummary | null>(null);
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<ApplicationItem | null>(null);
  const [rejectionTarget, setRejectionTarget] = useState<ApplicationItem | null>(null);
  const [rejectionFeedback, setRejectionFeedback] = useState('');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [selectedForStageIds, setSelectedForStageIds] = useState<string[]>([]);
  const [topCount, setTopCount] = useState<number>(5);
  const [activeStage, setActiveStage] = useState<string>('Compatibilidade de currículo');
  const [nextStage, setNextStage] = useState<string>('Entrevista');
  const [hasExam, setHasExam] = useState<boolean>(false);
  const [examTitle, setExamTitle] = useState<string>('');
  const [examUrl, setExamUrl] = useState<string>('');
  const [batchEmailOpen, setBatchEmailOpen] = useState(false);
  const [batchEmailTemplate, setBatchEmailTemplate] = useState('');
  const [sendingBatch, setSendingBatch] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;

    async function load() {
      setLoading(true);
      setErrorMsg(null);
      try {
        const { data: jobRow, error: jobErr } = await supabase
          .from('company_jobs')
          .select(
            'id, title, company_name, area, location, seniority, description, selection_stages, stage_assessments, status',
          )
          .eq('id', id)
          .maybeSingle();

        if (jobErr) throw jobErr;
        if (!jobRow) throw new Error('Vaga não encontrada.');
        const currentJob = jobRow as JobSummary;
        if (active) {
          setJob(currentJob);
          const stagesList =
            currentJob.selection_stages && currentJob.selection_stages.length > 0
              ? currentJob.selection_stages
              : DEFAULT_STAGES;
          setActiveStage(stagesList[0] ?? 'Recebida');
          setNextStage(stagesList[1] ?? stagesList[0] ?? 'Entrevista');
        }

        const { data: rawApps, error: appsErr } = await supabase
          .from('company_job_applications')
          .select('*')
          .eq('job_id', id)
          .order('created_at', { ascending: false });

        if (appsErr) throw appsErr;
        const rows = (rawApps ?? []) as Array<Record<string, unknown>>;
        const userIds = Array.from(
          new Set(rows.map((r) => String(r.user_id ?? '')).filter(Boolean)),
        );

        let profilesById: Record<string, Record<string, unknown>> = {};
        let resumesByUser: Record<string, Record<string, unknown>> = {};
        let analysisByUser: Record<string, Record<string, unknown>> = {};
        let tracksByUser: Record<string, number> = {};

        if (userIds.length > 0) {
          const [{ data: profs }, { data: resumes }, { data: analyses }, { data: tracks }] =
            await Promise.all([
              supabase.from('profiles').select('*').in('id', userIds),
              supabase
                .from('resumes')
                .select('*')
                .in('user_id', userIds)
                .order('created_at', { ascending: false }),
              supabase
                .from('analyses')
                .select('*')
                .in('user_id', userIds)
                .order('created_at', { ascending: false }),
              supabase.from('track_progress').select('user_id,completed').in('user_id', userIds),
            ]);

          if (Array.isArray(profs)) {
            profilesById = Object.fromEntries(
              profs.map((p: Record<string, unknown>) => [String(p.id), p]),
            );
          }
          if (Array.isArray(resumes)) {
            for (const res of resumes as Array<Record<string, unknown>>) {
              const uid = String(res.user_id ?? '');
              if (uid && !resumesByUser[uid]) resumesByUser[uid] = res;
            }
          }
          if (Array.isArray(analyses)) {
            for (const item of analyses as Array<Record<string, unknown>>) {
              const uid = String(item.user_id ?? '');
              if (uid && !analysisByUser[uid]) analysisByUser[uid] = item;
            }
          }
          if (Array.isArray(tracks)) {
            for (const tr of tracks as Array<{ user_id?: string; completed?: boolean }>) {
              if (tr.user_id && tr.completed) {
                tracksByUser[tr.user_id] = (tracksByUser[tr.user_id] ?? 0) + 1;
              }
            }
          }
        }

        const mapped: ApplicationItem[] = await Promise.all(
          rows.map(async (row, idx) => {
            const uid = String(row.user_id ?? '');
            const profile = profilesById[uid] ?? {};
            const resume = resumesByUser[uid] ?? {};
            const analysis = analysisByUser[uid] ?? {};

            const name = String(
              row.candidate_name || profile.full_name || profile.name || `Candidata #${idx + 1}`,
            ).trim();

            const resumeFilePath = (resume.file_path as string | null) ?? null;
            let resumeSignedUrl: string | null = null;
            if (resumeFilePath) {
              const { data: signed } = await supabase.storage
                .from('resumes')
                .createSignedUrl(resumeFilePath, 60 * 15);
              resumeSignedUrl = signed?.signedUrl ?? null;
            }

            const skills = Array.from(
              new Set([
                ...extractStringArray(profile.skills),
                ...extractStringArray(analysis.skills),
              ]),
            );

            const resumeText =
              (resume.extracted_text as string | null) ||
              (profile.bio as string | null) ||
              null;

            const matchScore =
              typeof analysis.match_score === 'number'
                ? Math.max(0, Math.min(100, Math.round(analysis.match_score)))
                : 55;

            return {
              id: String(row.id),
              job_id: String(row.job_id),
              user_id: uid,
              message:
                (row.message as string | null) ||
                (row.cover_message as string | null) ||
                (row.mensagem as string | null) ||
                null,
              status: String(row.status || 'Recebida'),
              rejection_notified_at: (row.rejection_notified_at as string | null) ?? null,
              created_at: String(row.created_at ?? new Date().toISOString()),
              candidate_name: name,
              initials: getInitials(name),
              candidate_email:
                (row.candidate_email as string | null) || (profile.email as string | null) || null,
              candidate_headline:
                (profile.headline as string | null) || (profile.role as string | null) || null,
              candidate_level:
                (profile.level as string | null) || (profile.seniority as string | null) || null,
              candidate_location:
                (profile.location as string | null) || (profile.city as string | null) || null,
              candidate_bio: (profile.bio as string | null) || null,
              candidate_linkedin: (profile.linkedin_url as string | null) ?? null,
              candidate_portfolio: (profile.portfolio_url as string | null) ?? null,
              resume_file_name: (resume.file_name as string | null) ?? null,
              resume_signed_url: resumeSignedUrl,
              resume_text: resumeText,
              skills,
              matchScore,
              completedTracksCount: tracksByUser[uid] ?? 0,
            };
          }),
        );

        mapped.sort((a, b) => b.matchScore - a.matchScore);
        if (active) setApplications(mapped);
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : 'Não foi possível carregar as candidaturas.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    const saved = job?.stage_assessments?.[nextStage];
    setHasExam(Boolean(saved?.enabled));
    setExamTitle(saved?.title ?? '');
    setExamUrl(saved?.url ?? '');
  }, [job?.stage_assessments, nextStage]);

  const stageOptions = Array.from(
    new Set([
      'Recebida',
      ...(job?.selection_stages && job.selection_stages.length > 0
        ? job.selection_stages
        : DEFAULT_STAGES),
      'Aprovada',
      'Recusada',
    ]),
  );

  function selectTopCompatible() {
    const eligible = applications.filter((a) => a.status !== 'Recusada');
    const chosen = eligible.slice(0, Math.max(1, topCount)).map((a) => a.id);
    setSelectedForStageIds(chosen);
    setStatusBanner(
      `${chosen.length} candidata(s) mais compatíveis selecionada(s) para avançar.`,
    );
  }

  function toggleSelectCandidate(appId: string) {
    setSelectedForStageIds((prev) =>
      prev.includes(appId) ? prev.filter((item) => item !== appId) : [...prev, appId],
    );
  }

  async function saveStageAssessmentConfig() {
    if (!job) return;
    const nextMap: Record<string, StageAssessmentConfig> = {
      ...(job.stage_assessments ?? {}),
      [nextStage]: {
        enabled: hasExam,
        title: examTitle.trim() || `Prova · ${nextStage}`,
        url: examUrl.trim(),
      },
    };
    await supabase
      .from('company_jobs')
      .update({ stage_assessments: nextMap })
      .eq('id', job.id);
    setJob((prev) => (prev ? { ...prev, stage_assessments: nextMap } : prev));
  }

  async function handleCompleteStage() {
    const chosen = applications.filter((a) => selectedForStageIds.includes(a.id));
    if (chosen.length === 0) {
      setStatusBanner('Selecione ao menos uma candidata (ou use "Selecionar mais compatíveis").');
      return;
    }

    setUpdatingId('batch');
    const nowIso = new Date().toISOString();

    await saveStageAssessmentConfig();

    await Promise.all(
      chosen.map((person) =>
        supabase
          .from('company_job_applications')
          .update({ status: nextStage, updated_at: nowIso })
          .eq('id', person.id),
      ),
    );

    setApplications((prev) =>
      prev.map((item) =>
        selectedForStageIds.includes(item.id) ? { ...item, status: nextStage } : item,
      ),
    );

    const testLine =
      hasExam && examUrl.trim()
        ? `\n\nProva/teste da etapa (${examTitle.trim() || nextStage}): ${examUrl.trim()}`
        : '';

    setBatchEmailTemplate(
      `Olá! Concluímos a etapa "${activeStage}" da vaga "${job?.title ?? 'Nísia'}" e você avançou para "${nextStage}".${testLine}`,
    );
    setBatchEmailOpen(true);
    setUpdatingId(null);
  }

  async function handleSendBatchEmail() {
    const chosen = applications.filter((a) => selectedForStageIds.includes(a.id));
    const recipients = chosen
      .filter((c) => Boolean(c.candidate_email))
      .map((c) => ({ email: c.candidate_email as string, name: c.candidate_name }));

    setSendingBatch(true);
    const { data } = await supabase.functions.invoke('notify-application-status', {
      body: {
        mode: 'batch_advance',
        recipients,
        jobTitle: job?.title ?? 'Vaga',
        companyName: job?.company_name ?? 'Empresa parceira Nísia',
        stageName: activeStage,
        nextStageName: nextStage,
        customMessage: batchEmailTemplate.trim(),
        hasTest: hasExam,
        testTitle: examTitle.trim() || `Prova · ${nextStage}`,
        testUrl: examUrl.trim() || undefined,
      },
    });
    setSendingBatch(false);
    setBatchEmailOpen(false);
    setSelectedForStageIds([]);

    if (data && (data as { sent?: boolean }).sent) {
      setStatusBanner(
        `E-mail padrão enviado para ${recipients.length} candidata(s) na etapa "${nextStage}".`,
      );
    } else if (recipients.length > 0) {
      const gmailUrl = buildGmailComposeUrl({
        to: recipients.map((r) => r.email),
        subject: `Etapa concluída · Próxima fase em ${job?.title ?? 'Vaga Nísia'}`,
        body: batchEmailTemplate.trim(),
      });
      window.open(gmailUrl, '_blank', 'noopener,noreferrer');
      setStatusBanner(
        `Etapa concluída. Rascunho pronto aberto no Gmail para ${recipients.length} candidata(s).`,
      );
    } else {
      setStatusBanner('Etapa concluída (nenhuma candidata selecionada possui e-mail cadastrado).');
    }
  }

  async function applyStatusUpdate(
    target: ApplicationItem,
    nextStatus: string,
    feedbackNote?: string,
  ) {
    setUpdatingId(target.id);
    setStatusBanner(null);
    const nowIso = new Date().toISOString();

    const updatePayload: Record<string, unknown> = {
      status: nextStatus,
      updated_at: nowIso,
    };
    if (nextStatus === 'Recusada') {
      updatePayload.rejection_notified_at = nowIso;
      if (feedbackNote?.trim()) updatePayload.feedback_note = feedbackNote.trim();
    }

    const { error } = await supabase
      .from('company_job_applications')
      .update(updatePayload)
      .eq('id', target.id);

    if (error) {
      setErrorMsg(error.message);
      setUpdatingId(null);
      return;
    }

    setApplications((prev) =>
      prev.map((item) =>
        item.id === target.id
          ? {
              ...item,
              status: nextStatus,
              rejection_notified_at:
                nextStatus === 'Recusada' ? nowIso : item.rejection_notified_at,
            }
          : item,
      ),
    );
    setSelectedCandidate((prev) =>
      prev && prev.id === target.id ? { ...prev, status: nextStatus } : prev,
    );

    if (nextStatus === 'Recusada') {
      const { data: fnData } = await supabase.functions.invoke('notify-application-status', {
        body: {
          mode: 'single',
          to: target.candidate_email,
          candidateName: target.candidate_name,
          jobTitle: job?.title ?? 'Vaga',
          companyName: job?.company_name ?? 'Empresa parceira Nísia',
          status: nextStatus,
          feedbackNote: feedbackNote?.trim() || undefined,
        },
      });

      if (fnData && (fnData as { sent?: boolean }).sent) {
        setStatusBanner(
          `Etapa atualizada para Recusada e e-mail enviado para ${target.candidate_name}.`,
        );
      } else if (target.candidate_email) {
        const gmailUrl = buildGmailComposeUrl({
          to: target.candidate_email,
          subject: `Atualização sobre sua candidatura · ${job?.title ?? 'Vaga Nísia'}`,
          body: `Olá, ${target.candidate_name}!\n\nAgradecemos pelo seu interesse na vaga ${job?.title ?? ''}.\nNeste momento, seguimos com outros perfis para a próxima etapa.${feedbackNote?.trim() ? `\n\nRetorno: ${feedbackNote.trim()}` : ''}`,
        });
        window.open(gmailUrl, '_blank', 'noopener,noreferrer');
        setStatusBanner('Etapa atualizada para Recusada. Rascunho de retorno aberto no Gmail.');
      }
    } else {
      setStatusBanner(`Etapa de ${target.candidate_name} atualizada para "${nextStatus}".`);
    }

    setUpdatingId(null);
  }

  function handleSelectStage(target: ApplicationItem, nextStatus: string) {
    if (nextStatus === 'Recusada') {
      setRejectionTarget(target);
      setRejectionFeedback('');
      return;
    }
    void applyStatusUpdate(target, nextStatus);
  }

  function handleCopyResume(item: ApplicationItem) {
    if (!item.resume_text) return;
    void navigator.clipboard?.writeText(item.resume_text);
    setCopiedId(item.id);
    window.setTimeout(() => setCopiedId(null), 2000);
  }

  function handleDownloadResumeTxt(item: ApplicationItem) {
    if (!item.resume_text) return;
    const blob = new Blob([item.resume_text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `curriculo-${item.candidate_name.toLowerCase().replace(/\s+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const selectedMatch = selectedCandidate
    ? buildMatchSummary(
        {
          title: job?.title ?? 'Vaga',
          area: job?.area,
          seniority: job?.seniority,
          location: job?.location,
          description: job?.description,
        },
        {
          name: selectedCandidate.candidate_name,
          level: selectedCandidate.candidate_level,
          headline: selectedCandidate.candidate_headline,
          location: selectedCandidate.candidate_location,
          skills: selectedCandidate.skills,
          resumeText: selectedCandidate.resume_text,
        },
        {
          completedTracksCount: selectedCandidate.completedTracksCount,
          hasPortfolioOrLinkedin: Boolean(
            selectedCandidate.candidate_portfolio || selectedCandidate.candidate_linkedin,
          ),
          message: selectedCandidate.message,
        },
      )
    : null;

  return (
    <CompanyShell title="Candidaturas recebidas" active="jobs">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <Link
          to="/empresas/vagas"
          className={`inline-flex items-center gap-2 text-xs font-extrabold text-[#57454F] hover:text-[#251823] rounded-[6px] ${COMPANY_FOCUS_PLUM}`}
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Voltar para Minhas vagas</span>
        </Link>
      </div>

      {job && (
        <section className="overflow-hidden rounded-[22px] border border-[#1F1F1F] bg-[#FFFDFA] mb-5">
          <div className="bg-[#F4E7F1] border-b border-[#1F1F1F] px-5 py-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B0F62]">
              Fases do processo seletivo · {job.title}
            </span>
            <span className="rounded-full border border-[#1F1F1F] bg-[#EFF5D7] px-3 py-0.5 text-[11px] font-extrabold text-[#354707]">
              {applications.length} {applications.length === 1 ? 'inscrita' : 'inscritas'}
            </span>
          </div>

          <div className="p-5 space-y-3.5">
            <p className="text-xs text-[#57454F]">
              Clique em uma fase para definir a etapa atual da triagem.
            </p>
            <ol className="flex flex-wrap gap-2">
              {stageOptions
                .filter((s) => s !== 'Recusada')
                .map((stage, idx) => {
                  const countInStage = applications.filter((a) => a.status === stage).length;
                  const isActive = stage === activeStage;
                  const hasSavedTest = Boolean(job.stage_assessments?.[stage]?.enabled);
                  return (
                    <li key={stage}>
                      <button
                        type="button"
                        onClick={() => setActiveStage(stage)}
                        className={`inline-flex items-center gap-2 rounded-full border border-[#1F1F1F] px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
                          isActive
                            ? 'bg-[#6B0F62] text-[#FFFDFA]'
                            : 'bg-[#FAF6F0] text-[#251823] hover:bg-[#F4E7F1]'
                        }`}
                      >
                        <span>
                          {idx + 1}. {stage}
                        </span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                            isActive
                              ? 'bg-[#FFFDFA] text-[#6B0F62]'
                              : 'bg-[#FFFDFA] text-[#251823] border border-[#DACECA]'
                          }`}
                        >
                          {countInStage}
                        </span>
                        {hasSavedTest && (
                          <ClipboardCheck className="w-3.5 h-3.5" aria-label="Etapa com prova" />
                        )}
                      </button>
                    </li>
                  );
                })}
            </ol>
          </div>
        </section>
      )}

      <section className="overflow-hidden rounded-[22px] border border-[#1F1F1F] bg-[#FFFDFA] mb-6">
        <div className="bg-[#FAF6F0] border-b border-[#1F1F1F] px-5 py-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#251823]">
            Triagem e avanço de etapa
          </span>
          <span className="rounded-full border border-[#1F1F1F] bg-[#F4E7F1] px-3 py-0.5 text-[11px] font-extrabold text-[#6B0F62]">
            {selectedForStageIds.length} selecionada(s)
          </span>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-extrabold text-[#251823]">
              <label className="inline-flex items-center gap-1.5 rounded-full border border-[#DACECA] bg-[#FAF6F0] px-3 py-1.5">
                <span>Top</span>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={topCount}
                  onChange={(e) => setTopCount(Number(e.target.value) || 1)}
                  className="w-12 bg-transparent text-xs font-extrabold text-[#251823] outline-none"
                />
              </label>

              <button
                type="button"
                onClick={selectTopCompatible}
                className={`nisia-btn-secondary text-xs py-2 px-4 ${COMPANY_FOCUS_PLUM}`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#6B0F62]" aria-hidden="true" />
                <span>Selecionar {topCount} mais compatíveis</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs font-extrabold text-[#251823]">
              <label className="inline-flex items-center gap-2">
                <span>Avançar para:</span>
                <select
                  value={nextStage}
                  onChange={(e) => setNextStage(e.target.value)}
                  className={`nisia-input py-2 text-xs ${COMPANY_FOCUS_PLUM}`}
                >
                  {stageOptions.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                disabled={updatingId === 'batch'}
                onClick={() => void handleCompleteStage()}
                className={`nisia-btn-primary text-xs ${COMPANY_FOCUS_PLUM}`}
              >
                <span>Concluir etapa e enviar e-mail</span>
              </button>
            </div>
          </div>

          <div className="rounded-[16px] border border-[#DACECA] bg-[#FAF6F0] p-3.5 flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-extrabold text-[#251823] cursor-pointer">
              <input
                type="checkbox"
                checked={hasExam}
                onChange={(e) => setHasExam(e.target.checked)}
                className="accent-[#6B0F62] w-4 h-4"
              />
              <ClipboardCheck className="w-4 h-4 text-[#6B0F62]" aria-hidden="true" />
              <span>Esta etapa tem prova / exame</span>
            </label>

            {hasExam && (
              <>
                <input
                  type="text"
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  placeholder="Nome do teste (ex.: Desafio Frontend)"
                  className={`nisia-input py-1.5 text-xs max-w-[230px] bg-[#FFFDFA] ${COMPANY_FOCUS_PLUM}`}
                />
                <div className="flex items-center gap-1.5 flex-1 min-w-[240px]">
                  <Link2 className="w-4 h-4 text-[#6B0F62] shrink-0" aria-hidden="true" />
                  <input
                    type="url"
                    value={examUrl}
                    onChange={(e) => setExamUrl(e.target.value)}
                    placeholder="Anexar link do teste (https://...)"
                    className={`nisia-input py-1.5 text-xs flex-1 bg-[#FFFDFA] ${COMPANY_FOCUS_PLUM}`}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {statusBanner && (
        <div
          role="status"
          aria-live="polite"
          className="mb-5 rounded-[14px] border border-[#1F1F1F] bg-[#EFF5D7] px-4 py-3 text-xs sm:text-sm font-bold text-[#354707] flex items-center justify-between gap-2"
        >
          <span>{statusBanner}</span>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="text-xs font-extrabold underline"
          >
            Fechar
          </button>
        </div>
      )}

      {loading ? (
        <div className="nisia-card p-6 text-sm font-bold text-[#57454F]">Carregando...</div>
      ) : errorMsg ? (
        <div role="alert" className="nisia-card p-6 text-sm font-bold text-[#8E213C]">
          {errorMsg}
        </div>
      ) : applications.length === 0 ? (
        <div className="nisia-card p-6 text-center space-y-2">
          <Users className="w-6 h-6 text-[#6B0F62] mx-auto" aria-hidden="true" />
          <p className="text-sm font-extrabold text-[#251823]">Nenhuma inscrita nesta vaga ainda.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {applications.map((app, index) => {
            const cardAccent = ['bg-[#F47B20]', 'bg-[#9CC322]', 'bg-[#F78AD0]'][index % 3];
            return (
              <article
                key={app.id}
                className="overflow-hidden rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA] flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`${cardAccent} border-b border-[#1F1F1F] px-5 py-3 flex items-center justify-between gap-2`}
                  >
                    <label className="inline-flex items-center gap-2 text-xs font-extrabold text-[#1F1F1F] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedForStageIds.includes(app.id)}
                        onChange={() => toggleSelectCandidate(app.id)}
                        className="accent-[#6B0F62] w-4 h-4"
                      />
                      <span>Selecionar</span>
                    </label>
                    <span className="rounded-full border border-[#1F1F1F] bg-[#FFFDFA] text-[#251823] px-2.5 py-0.5 text-[11px] font-extrabold">
                      {app.matchScore}% match
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-full bg-[#F4E7F1] border border-[#1F1F1F] flex items-center justify-center text-sm font-extrabold text-[#6B0F62] shrink-0">
                        {app.initials}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-extrabold text-[#251823] truncate">
                          {app.candidate_name}
                        </h3>
                        <p className="text-xs text-[#57454F] truncate">
                          {app.candidate_location ||
                            new Date(app.created_at).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 rounded-[12px] border border-[#DACECA] bg-[#FAF6F0] p-3">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#6B0F62] inline-flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" aria-hidden="true" />
                        <span>Mensagem</span>
                      </p>
                      <p className="mt-1 text-xs text-[#251823] line-clamp-2">
                        {app.message?.trim() || 'Candidata não deixou mensagem adicional.'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedCandidate(app)}
                    className={`nisia-btn-secondary w-full justify-center text-xs ${COMPANY_FOCUS_PLUM}`}
                  >
                    <UserRound className="w-4 h-4" aria-hidden="true" />
                    <span>Ver perfil e currículo</span>
                  </button>

                  <label className="flex items-center justify-between gap-2 text-xs font-bold text-[#57454F]">
                    <span className="inline-flex items-center gap-1 text-[#251823]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#354707]" aria-hidden="true" />
                      <span>Etapa</span>
                    </span>
                    <select
                      disabled={updatingId === app.id}
                      value={app.status}
                      onChange={(e) => handleSelectStage(app, e.target.value)}
                      className={`rounded-full border border-[#1F1F1F] bg-[#FAF6F0] px-3 py-1 text-xs font-extrabold text-[#251823] ${COMPANY_FOCUS_PLUM}`}
                    >
                      {stageOptions.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </label>

                  {app.status === 'Recusada' && app.rejection_notified_at && (
                    <p className="text-[11px] font-semibold text-[#57454F]">
                      Retorno registrado em{' '}
                      {new Date(app.rejection_notified_at).toLocaleDateString('pt-BR')}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {batchEmailOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#251823]/60 p-4 flex items-center justify-center"
          onClick={() => setBatchEmailOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA] p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B0F62]">
                  E-mail padrão da empresa
                </p>
                <h2 className="text-base font-extrabold text-[#251823]">
                  Enviar aviso para {selectedForStageIds.length} selecionada(s)
                </h2>
              </div>
              <button
                type="button"
                aria-label="Fechar"
                onClick={() => setBatchEmailOpen(false)}
                className="w-8 h-8 rounded-full border border-[#DACECA] inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <textarea
              rows={5}
              value={batchEmailTemplate}
              onChange={(e) => setBatchEmailTemplate(e.target.value)}
              className={`nisia-input text-xs ${COMPANY_FOCUS_PLUM}`}
            />

            {hasExam && examUrl.trim() && (
              <p className="text-xs font-bold text-[#354707] bg-[#EFF5D7] rounded-[12px] px-3 py-2">
                Link da prova incluído: {examUrl.trim()}
              </p>
            )}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setBatchEmailOpen(false);
                  setSelectedForStageIds([]);
                }}
                className="nisia-btn-secondary text-xs"
              >
                Pular e-mail
              </button>
              <button
                type="button"
                disabled={sendingBatch}
                onClick={() => void handleSendBatchEmail()}
                className={`nisia-btn-primary text-xs ${COMPANY_FOCUS_PLUM}`}
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{sendingBatch ? 'Enviando...' : 'Enviar e-mail para todas'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {rejectionTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reject-modal-title"
          className="fixed inset-0 z-50 bg-[#251823]/60 p-4 flex items-center justify-center"
          onClick={() => setRejectionTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA] p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8E213C]">
                  Encerrar participação
                </p>
                <h2 id="reject-modal-title" className="text-base font-extrabold text-[#251823]">
                  Enviar retorno para {rejectionTarget.candidate_name}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Cancelar"
                onClick={() => setRejectionTarget(null)}
                className="w-8 h-8 rounded-full border border-[#DACECA] inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <textarea
              rows={3}
              className={`nisia-input text-xs ${COMPANY_FOCUS_PLUM}`}
              value={rejectionFeedback}
              onChange={(e) => setRejectionFeedback(e.target.value)}
              placeholder="Feedback construtivo (opcional)..."
            />

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectionTarget(null)}
                className="nisia-btn-secondary text-xs"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={updatingId === rejectionTarget.id}
                onClick={() => {
                  const target = rejectionTarget;
                  setRejectionTarget(null);
                  void applyStatusUpdate(target, 'Recusada', rejectionFeedback);
                }}
                className={`nisia-btn-primary text-xs ${COMPANY_FOCUS_PLUM}`}
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Confirmar e enviar e-mail</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedCandidate && selectedMatch && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#251823]/60 p-4 sm:p-6 overflow-y-auto flex items-start justify-center"
          onClick={() => setSelectedCandidate(null)}
        >
          <div
            className="w-full max-w-5xl my-auto rounded-[24px] border border-[#1F1F1F] bg-[#FAF6F0] p-5 sm:p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[#57454F]">
                <Calendar className="w-4 h-4 text-[#6B0F62]" aria-hidden="true" />
                <span>
                  Inscrita em {new Date(selectedCandidate.created_at).toLocaleDateString('pt-BR')}
                </span>
              </div>
              <button
                type="button"
                aria-label="Fechar"
                onClick={() => setSelectedCandidate(null)}
                className="w-9 h-9 rounded-full bg-[#FFFDFA] border border-[#1F1F1F] text-[#251823] inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-5">
              <section className="nisia-card p-6 space-y-6">
                <div className="flex flex-col sm:flex-row gap-5 sm:items-center">
                  <div className="w-20 h-20 rounded-full bg-[#F4E7F1] border border-[#1F1F1F] flex items-center justify-center text-2xl font-extrabold text-[#6B0F62] shrink-0">
                    {selectedCandidate.initials}
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-extrabold text-[#251823]">
                      {selectedCandidate.candidate_name}
                    </h2>
                    <p className="text-sm font-bold text-[#57454F]">
                      {[
                        selectedCandidate.candidate_headline || 'Candidata nísia',
                        selectedCandidate.candidate_level || 'Nível não informado',
                      ].join(' · ')}
                    </p>
                    <p className="mt-2 text-xs text-[#57454F] inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {[selectedCandidate.candidate_location, selectedCandidate.candidate_email]
                          .filter(Boolean)
                          .join(' · ') || 'Dados de contato vinculados à conta'}
                      </span>
                    </p>
                  </div>
                  <div className="rounded-[14px] bg-[#EFF5D7] border border-[#354707]/20 px-4 py-3 text-center">
                    <p className="text-2xl font-extrabold text-[#354707]">
                      {selectedCandidate.matchScore}%
                    </p>
                    <p className="text-[10px] font-extrabold uppercase text-[#354707]">
                      Compatibilidade
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#DACECA] pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h3 className="text-sm font-extrabold text-[#251823] inline-flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#6B0F62]" aria-hidden="true" />
                      <span>
                        Currículo
                        {selectedCandidate.resume_file_name
                          ? ` · ${selectedCandidate.resume_file_name}`
                          : ''}
                      </span>
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedCandidate.resume_signed_url && (
                        <a
                          href={selectedCandidate.resume_signed_url}
                          target="_blank"
                          rel="noreferrer"
                          className="nisia-btn-secondary text-xs py-1.5 px-3"
                        >
                          <span>Abrir PDF</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}
                      {selectedCandidate.resume_text && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleCopyResume(selectedCandidate)}
                            className="nisia-btn-secondary text-xs py-1.5 px-3"
                          >
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{copiedId === selectedCandidate.id ? 'Copiado' : 'Copiar'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadResumeTxt(selectedCandidate)}
                            className="nisia-btn-secondary text-xs py-1.5 px-3"
                          >
                            <Download className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Baixar .txt</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="rounded-[14px] border border-[#DACECA] bg-[#FAF6F0] p-4 max-h-72 overflow-y-auto">
                    <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-[#251823]">
                      {selectedCandidate.resume_text ||
                        'Essa candidata ainda não anexou currículo nem preencheu resumo.'}
                    </pre>
                  </div>
                </div>
              </section>

              <aside className="space-y-4">
                <section className="nisia-card p-5 space-y-3">
                  <h3 className="text-sm font-extrabold text-[#251823]">Contato e etapa</h3>
                  {selectedCandidate.candidate_email && (
                    <a
                      href={buildGmailComposeUrl({
                        to: selectedCandidate.candidate_email,
                        subject: `Contato · ${job?.title ?? 'Vaga Nísia'}`,
                        body: `Olá, ${selectedCandidate.candidate_name}!`,
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`nisia-btn-primary w-full ${COMPANY_FOCUS_PLUM}`}
                    >
                      <Mail className="w-4 h-4" aria-hidden="true" />
                      <span>Iniciar conversa</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setSavedIds((prev) => ({
                        ...prev,
                        [selectedCandidate.id]: !prev[selectedCandidate.id],
                      }))
                    }
                    className={`nisia-btn-secondary w-full ${COMPANY_FOCUS_PLUM}`}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        savedIds[selectedCandidate.id] ? 'fill-[#F78AD0] text-[#1F1F1F]' : ''
                      }`}
                      aria-hidden="true"
                    />
                    <span>{savedIds[selectedCandidate.id] ? 'Perfil salvo' : 'Salvar perfil'}</span>
                  </button>

                  <label className="block pt-2 border-t border-[#DACECA]">
                    <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[#57454F] mb-1.5">
                      Etapa atual
                    </span>
                    <select
                      disabled={updatingId === selectedCandidate.id}
                      value={selectedCandidate.status}
                      onChange={(e) => handleSelectStage(selectedCandidate, e.target.value)}
                      className={`nisia-input text-xs font-bold ${COMPANY_FOCUS_PLUM}`}
                    >
                      {stageOptions.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </label>
                </section>

                <section className="rounded-[16px] bg-[#F4E7F1] border border-[#DACECA] p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#6B0F62]" aria-hidden="true" />
                    <h3 className="text-sm font-extrabold text-[#251823]">Por que ela combina?</h3>
                  </div>
                  <p className="text-xs leading-relaxed font-semibold text-[#251823]">
                    {selectedMatch.message}
                  </p>
                  <div className="border-t border-[#DACECA] pt-2.5 space-y-1.5">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B0F62]">
                      Além do currículo · Cultura
                    </p>
                    <ul className="space-y-1 text-xs leading-relaxed text-[#251823]">
                      {selectedMatch.cultureSignals.map((signal) => (
                        <li key={signal}>• {signal}</li>
                      ))}
                    </ul>
                  </div>
                  {selectedMatch.gaps.length > 0 && (
                    <p className="text-[11px] leading-relaxed text-[#57454F]">
                      Ponto de atenção: {selectedMatch.gaps.join('; ')}.
                    </p>
                  )}
                </section>
              </aside>
            </div>
          </div>
        </div>
      )}
    </CompanyShell>
  );
}