import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Asterisk,
  Briefcase,
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  Laptop,
  MessageCircle,
  PenTool,
  RefreshCw,
  Search,
  Table2,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import {
  AppliedJobsCarousel,
  type AppliedJobCarouselItem,
} from '../components/AppliedJobsCarousel';
import { supabase } from '../lib/supabase';
import { savePendingRedirect } from '../lib/pendingRedirect';
import {
  CATEGORIES,
  LEVELS,
  WORK_MODELS,
  categorize,
  classifyJob,
  normalize,
  type Category,
  type JobTags,
} from '../lib/jobFilters';

interface JobRow {
  id: string;
  title: string;
  company: string | null;
  location: string | null;
  description: string | null;
  source_name: string | null;
  apply_url: string | null;
  category: string | null;
  posted_at: string | null;
  last_seen_at: string | null;
}

interface SyncJobsResponse {
  synced?: number;
  rate_limited?: boolean;
  partial_failure?: boolean;
  message?: string;
  error?: string;
  sources_summary?: {
    gupy?: number;
    jsearch?: number;
  };
}

type JobLinkKind = 'direct' | 'search' | 'none';

interface ClassifiedJobUrl {
  url: string | null;
  kind: JobLinkKind;
}

const ALL = 'Todas';
const PAGE_SIZE = 6;
const FIRST_PAGE_SIZE = PAGE_SIZE - 1;
const HEADER_COLORS = [
  'bg-[#F47B20]',
  'bg-[#9BC323]',
  'bg-[#F78AD0]',
  'bg-[#F78AD0]',
  'bg-[#F47B20]',
  'bg-[#9BC323]',
];

const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  'Auxiliar Administrativo': FileText,
  Tecnologia: Laptop,
  Atendimento: MessageCircle,
  Design: PenTool,
  Marketing: TrendingUp,
  'Gestão': Table2,
  Outras: Briefcase,
};

type FilterKey = 'category' | 'workModel' | 'level';
type Filters = Record<FilterKey, string>;

const NO_FILTERS: Filters = { category: ALL, workModel: ALL, level: ALL };

const FILTER_GROUPS: { key: FilterKey; label: string; options: readonly string[] }[] = [
  { key: 'workModel', label: 'Modelo de trabalho', options: WORK_MODELS },
  { key: 'level', label: 'Nível', options: LEVELS },
];

const FOCUS_DARK =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#251823]';
const FOCUS_PLUM =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B0F62]';

interface ClassifiedJob {
  job: JobRow;
  tags: JobTags;
  category: Category;
}

function matches(item: ClassifiedJob, filters: Filters): boolean {
  return (
    (filters.category === ALL || item.category === filters.category) &&
    (filters.workModel === ALL || item.tags.workModel === filters.workModel) &&
    (filters.level === ALL || item.tags.levels.some((level) => level === filters.level))
  );
}

function relevance({ job, tags }: ClassifiedJob, role: string, level: string): number {
  const title = normalize(job.title);
  const words = normalize(role).split(/\W+/).filter((word) => word.length > 2);
  const roleScore = words.filter((word) => title.includes(word)).length * 2;
  const levelScore = tags.levels.some((l) => level.includes(l)) ? 1 : 0;
  return roleScore + levelScore;
}

function classifyJobUrl(rawUrl: string | null): ClassifiedJobUrl {
  if (!rawUrl) return { url: null, kind: 'none' };
  const trimmed = rawUrl.trim();
  if (!trimmed) return { url: null, kind: 'none' };

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { url: null, kind: 'none' };
    }

    const host = parsed.hostname.toLowerCase();
    const path = parsed.pathname.toLowerCase().replace(/\/+$/, '') || '/';
    const query = parsed.search.toLowerCase();

    const isSearchOrHome =
      path === '/' ||
      path === '/jobs' ||
      path.includes('/job-search') ||
      path.includes('/jobs/search') ||
      path.includes('/search') ||
      query.includes('keywords=');

    if (isSearchOrHome) {
      return { url: parsed.toString(), kind: 'search' };
    }

    const isGupyHost = host === 'gupy.io' || host.endsWith('.gupy.io');
    const hasGupyJobSlug = path.includes('/jobs/') || path.includes('/job/');
    if (isGupyHost && !hasGupyJobSlug) {
      return { url: parsed.toString(), kind: 'search' };
    }

    return { url: parsed.toString(), kind: 'direct' };
  } catch {
    return { url: null, kind: 'none' };
  }
}

async function readInvokeErrorDetail(fnError: unknown): Promise<string> {
  if (!fnError || typeof fnError !== 'object') return 'Erro inesperado.';
  const errObj = fnError as { message?: string; context?: Response };
  const ctx = errObj.context;

  if (ctx && typeof ctx.text === 'function') {
    try {
      const raw = await ctx.text();
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as { error?: string; message?: string };
          return parsed?.error || parsed?.message || raw.slice(0, 180);
        } catch {
          return raw.slice(0, 180);
        }
      }
    } catch {
      // ignora falha de leitura do corpo
    }
  }

  return errObj.message || 'Falha ao chamar sync-jobs.';
}

export function Jobs() {
  const navigate = useNavigate();
  const suggestedRole = (useLocation().state as { suggestedRole?: string } | null)?.suggestedRole;

  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [appliedItems, setAppliedItems] = useState<AppliedJobCarouselItem[]>([]);
  const [profile, setProfile] = useState({ role: '', level: '' });
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'relevance' | 'recent'>('relevance');
  const [page, setPage] = useState(1);

  async function loadJobs() {
    setLoading(true);
    const { data: externalData, error: externalError } = await supabase
      .from('jobs')
      .select(
        'id, title, company, location, description, source_name, apply_url, category, posted_at, last_seen_at',
      )
      .order('last_seen_at', { ascending: false })
      .limit(500);

    const { data: internalData, error: internalError } = await supabase
      .from('company_jobs')
      .select('id,title,description,area,location,status,posted_at:created_at,company_name')
      .eq('status', 'Ativa')
      .order('created_at', { ascending: false });

    const internalJobs: JobRow[] = (internalData ?? []).map((job) => ({
      id: `nisia-company:${job.id}`,
      title: job.title,
      company: job.company_name || 'Empresa nísia',
      location: job.location,
      description: job.description,
      source_name: 'Nísia',
      apply_url: `/vagas/detalhes/${job.id}`,
      category: job.area,
      posted_at: job.posted_at,
      last_seen_at: job.posted_at,
    }));

    if (externalError && internalError) {
      setFeedback('Não foi possível carregar as vagas agora.');
    } else {
      setJobs([...internalJobs, ...(externalData ?? [])]);
    }
    setLoading(false);
  }

  async function loadProfileAndApplications() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const [{ data: profileRow }, { data: apps }] = await Promise.all([
      supabase
        .from('profiles')
        .select('target_role, current_level')
        .eq('id', user.id)
        .maybeSingle(),
      supabase
        .from('company_job_applications')
        .select('id,job_id,status,updated_at,created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
    ]);

    setProfile({
      role: profileRow?.target_role ?? '',
      level: profileRow?.current_level ?? '',
    });

    if (apps && apps.length > 0) {
      const jobIds = Array.from(new Set(apps.map((a) => String(a.job_id))));
      const { data: jobsRows } = await supabase
        .from('company_jobs')
        .select('id,title,company_name')
        .in('id', jobIds);

      const byId = new Map(
        (jobsRows ?? []).map((j) => [
          String(j.id),
          {
            title: String(j.title),
            company_name: String(j.company_name || 'Empresa nísia'),
          },
        ]),
      );

      setAppliedItems(
        apps.map((a) => {
          const info = byId.get(String(a.job_id));
          return {
            id: String(a.id),
            job_id: String(a.job_id),
            title: info?.title ?? 'Vaga Nísia',
            company_name: info?.company_name ?? 'Empresa nísia',
            status: String(a.status || 'Recebida'),
            updated_at: (a.updated_at as string | null) ?? (a.created_at as string | null),
          };
        }),
      );
    } else {
      setAppliedItems([]);
    }
  }

  useEffect(() => {
    void loadJobs();
    void loadProfileAndApplications();
  }, []);

  async function handleAnalyzeCompatibility(job: JobRow, linkInfo: ClassifiedJobUrl) {
    const payload = {
      jobTitle: job.title,
      jobDescription: job.description ?? '',
      jobUrl: linkInfo.kind === 'direct' ? (linkInfo.url ?? '') : '',
      sourceName: job.source_name ?? '',
      returnTo: '/vagas',
    };

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      const pending = { pathname: '/analise', state: payload };
      savePendingRedirect(pending);
      navigate('/entrar', { state: { from: pending } });
      return;
    }

    navigate('/analise', { state: payload });
  }

  function handleAdaptResume(job: JobRow, linkInfo: ClassifiedJobUrl) {
    const payload = {
      jobTitle: job.title,
      jobDescription: job.description ?? '',
      jobUrl: linkInfo.kind === 'direct' ? (linkInfo.url ?? '') : '',
      sourceName: job.source_name ?? '',
      returnTo: '/vagas',
    };
    navigate('/curriculo/adaptar', { state: payload });
  }

  async function handleSyncJobs() {
    setSyncing(true);
    setFeedback(null);
    const query =
      search.trim() || suggestedRole || profile.role || 'frontend react backend software engineer';

    const { data, error } = await supabase.functions.invoke<SyncJobsResponse>('sync-jobs', {
      body: { query, include_adzuna: false },
    });

    if (error || data?.error) {
      const detail = error ? await readInvokeErrorDetail(error) : data?.error;
      setFeedback(`Falha ao sincronizar (${detail}). Exibindo vagas salvas.`);
    } else if (data?.rate_limited) {
      setFeedback(data.message || 'Vagas já atualizadas nas últimas 24 horas.');
      await loadJobs();
    } else {
      setFeedback(
        data?.message ||
          (data?.synced ? `${data.synced} vagas sincronizadas.` : 'Nenhuma vaga nova por enquanto.'),
      );
      await loadJobs();
    }
    setSyncing(false);
  }

  const classified = useMemo<ClassifiedJob[]>(
    () =>
      jobs.map((job) => {
        const tags = classifyJob(job);
        return { job, tags, category: categorize(job, tags) };
      }),
    [jobs],
  );

  const terms = normalize(search).split(/\s+/).filter(Boolean);
  const filtered = classified.filter(
    (item) => matches(item, filters) && terms.every((term) => item.tags.searchText.includes(term)),
  );

  const role = suggestedRole || profile.role;
  const sorted =
    sort === 'recent'
      ? filtered
      : [...filtered].sort(
          (a, b) => relevance(b, role, profile.level) - relevance(a, role, profile.level),
        );

  const totalPages = 1 + Math.ceil(Math.max(0, sorted.length - FIRST_PAGE_SIZE) / PAGE_SIZE);
  const currentPage = Math.min(page, totalPages);
  const isFirstPage = currentPage === 1;
  const firstIndex = isFirstPage ? 0 : FIRST_PAGE_SIZE + (currentPage - 2) * PAGE_SIZE;
  const visible = sorted.slice(
    firstIndex,
    firstIndex + (isFirstPage ? FIRST_PAGE_SIZE : PAGE_SIZE),
  );

  const firstPage = Math.max(1, Math.min(currentPage - 1, totalPages - 2));
  const pages = Array.from({ length: Math.min(3, totalPages) }, (_, i) => firstPage + i);

  function setFilter(key: FilterKey, value: string) {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  }

  const pageButton = `w-10 h-10 rounded-[10px] border text-sm font-extrabold inline-flex items-center justify-center disabled:opacity-40 ${FOCUS_PLUM}`;
  const pageIdle = 'bg-[#FFFDFA] border-[#DACECA] text-[#251823]';

  return (
    <div className="space-y-8 pt-8 sm:pt-12">
      <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
        <div className="space-y-2">
          <h1 className="text-[40px] sm:text-[60px] font-extrabold text-[#6B0F62] leading-[1.05] tracking-[-0.04em]">
            Vagas de trabalho
          </h1>
          <p className="max-w-[680px] text-[16px] leading-relaxed text-[#57454F]">
            Encontre oportunidades alinhadas ao seu nível, à sua área e ao seu momento de carreira.
          </p>
        </div>

        <div className="self-start inline-flex items-center gap-2.5 rounded-[14px] bg-[#F78AD0] border border-[#1F1F1F] px-4 py-3 text-[12px] font-extrabold uppercase tracking-wider text-[#1F1F1F]">
          <Briefcase className="w-4 h-4" aria-hidden="true" />
          Encontre seu lugar
        </div>
      </header>

      <AppliedJobsCarousel items={appliedItems} />

      <div className="grid grid-cols-1 lg:grid-cols-[244px_1fr] gap-6 items-start">
        <aside className="bg-[#FFFDFA] border border-[#DACECA] rounded-[20px] p-5 space-y-4">
          <div className="space-y-3">
            <h2 className="text-[15px] font-extrabold text-[#251823]">Filtrar por área</h2>
            <label className="flex items-center gap-2 rounded-[12px] border border-[#DACECA] bg-[#FFFDFA] px-3.5 focus-within:border-[#6B0F62] focus-within:ring-2 focus-within:ring-[#6B0F62]/20">
              <span className="sr-only">Buscar vagas</span>
              <Search className="w-4 h-4 shrink-0 text-[#6B0F62]" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Buscar..."
                className="w-full min-w-0 bg-transparent py-2.5 text-[13px] text-[#251823] outline-none"
              />
            </label>
          </div>

          <div role="group" aria-label="Área" className="flex flex-col gap-2">
            {[ALL, ...CATEGORIES].map((option) => {
              const active = filters.category === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter('category', option)}
                  className={`flex w-full items-center gap-2 rounded-full border px-3.5 py-2 text-left text-[12px] font-bold ${FOCUS_PLUM} ${
                    active
                      ? 'bg-[#6B0F62] border-[#6B0F62] text-[#FFFDFA]'
                      : 'bg-[#FFFDFA] border-[#DACECA] text-[#251823] hover:bg-[#F4E7F1]'
                  }`}
                >
                  {active && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                  {option}
                </button>
              );
            })}
          </div>

          {FILTER_GROUPS.map(({ key, label, options }) => (
            <label key={key} className="block space-y-1.5">
              <span className="text-[12px] font-extrabold text-[#251823]">{label}</span>
              <select
                value={filters[key]}
                onChange={(e) => setFilter(key, e.target.value)}
                className={`w-full rounded-[12px] border border-[#DACECA] bg-[#FFFDFA] px-3 py-2.5 text-[12px] font-bold text-[#251823] ${FOCUS_PLUM}`}
              >
                <option value={ALL}>{ALL}</option>
                {options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </aside>

        <section className="space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="text-[14px] font-extrabold text-[#251823]">
              {loading
                ? 'Carregando vagas...'
                : `${sorted.length} ${sorted.length === 1 ? 'vaga encontrada' : 'vagas encontradas'}`}
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleSyncJobs}
                disabled={syncing}
                className={`inline-flex items-center gap-1.5 text-[12px] font-bold text-[#6B0F62] hover:underline disabled:opacity-50 ${FOCUS_PLUM}`}
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                {syncing ? 'Atualizando...' : 'Atualizar vagas'}
              </button>
              <select
                aria-label="Ordenar vagas"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as 'relevance' | 'recent');
                  setPage(1);
                }}
                className={`rounded-[10px] border border-[#DACECA] bg-[#FFFDFA] px-3 py-2 text-[12px] font-bold text-[#251823] ${FOCUS_PLUM}`}
              >
                <option value="relevance">Mais relevantes</option>
                <option value="recent">Mais recentes</option>
              </select>
            </div>
          </div>

          {feedback && (
            <p
              role="status"
              className="text-xs font-semibold text-[#57454F] bg-[#F4E7F1] border border-[#DACECA] rounded-[12px] px-3.5 py-2"
            >
              {feedback}
            </p>
          )}

          {!loading && sorted.length === 0 && (
            <p className="rounded-[16px] border border-[#DACECA] bg-[#FFFDFA] p-6 text-center text-sm font-bold text-[#57454F]">
              Nenhuma vaga com esses filtros.{' '}
              <button
                type="button"
                onClick={() => {
                  setFilters(NO_FILTERS);
                  setSearch('');
                  setPage(1);
                }}
                className={`text-[#6B0F62] underline ${FOCUS_PLUM}`}
              >
                Limpar filtros
              </button>
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {isFirstPage && (
              <div className="relative flex min-h-[318px] flex-col items-start gap-3 rounded-[20px] border border-[#1F1F1F] bg-[#6B0F62] p-6 text-[#FFFDFA]">
                <Asterisk
                  className="absolute right-6 top-6 w-7 h-7 text-[#FFFDFA]"
                  aria-hidden="true"
                />
                <p className="text-[11px] font-extrabold uppercase tracking-wider">
                  Recomendação nísia
                </p>
                <h3 className="mt-3 max-w-[240px] text-[24px] font-extrabold leading-tight">
                  Não sabe por onde começar?
                </h3>
                <p className="text-[13px] leading-relaxed">
                  Compare seu currículo com uma vaga e descubra o que estudar.
                </p>
                <Link
                  to="/consultor"
                  state={{ returnTo: '/vagas' }}
                  className={`mt-auto inline-flex items-center gap-1 rounded-full bg-[#FFFDFA] border border-[#1F1F1F] px-4 py-2.5 text-[12px] font-extrabold text-[#6B0F62] ${FOCUS_PLUM}`}
                >
                  Fazer nova análise
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            )}

            {loading
              ? [1, 2, 3, 4, 5].map((n) => (
                  <div
                    key={n}
                    className="h-[318px] rounded-[20px] bg-[#FFFDFA] border border-[#DACECA] animate-pulse"
                  />
                ))
              : visible.map(({ job, tags, category }, index) => {
                  const linkInfo = classifyJobUrl(job.apply_url);
                  const Icon = CATEGORY_ICONS[category];
                  const headerBg = HEADER_COLORS[index % HEADER_COLORS.length];
                  const model = tags.workModel === 'Não informado' ? '' : tags.workModel;
                  const place = job.location?.trim() || 'Local não informado';
                  const where =
                    model && !normalize(place).startsWith(normalize(model))
                      ? `${model} · ${place}`
                      : place;

                  return (
                    <article
                      key={job.id}
                      className="flex flex-col min-h-[318px] overflow-hidden rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA]"
                    >
                      <div
                        className={`${headerBg} flex items-center justify-between gap-3 border-b border-[#1F1F1F] px-5 py-5`}
                      >
                        <div className="text-[11px] font-extrabold leading-relaxed text-[#251823]">
                          <p className="uppercase tracking-wider">
                            Vaga / {String(firstIndex + index + 1).padStart(2, '0')}
                          </p>
                          <p>{category}</p>
                        </div>
                        <span className="w-9 h-9 shrink-0 rounded-full bg-[#FFFDFA] border border-[#1F1F1F] inline-flex items-center justify-center">
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col gap-2.5 p-5">
                        <p className="text-[12px] font-semibold text-[#57454F]">{where}</p>
                        <h3 className="text-[20px] font-extrabold leading-snug text-[#251823]">
                          {job.title}
                        </h3>
                        <p className="text-[14px] leading-relaxed text-[#57454F] line-clamp-3">
                          {[job.company || 'Empresa não informada', job.description]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>

                        <div className="mt-auto pt-4 flex flex-col gap-2">
                          {job.id.startsWith('nisia-company:') ? (
                            <Link
                              to={`/vagas/detalhes/${job.id.replace('nisia-company:', '')}`}
                              className={`${headerBg} w-full rounded-full border border-[#1F1F1F] px-4 py-2.5 text-[12px] font-extrabold text-[#251823] inline-flex items-center justify-between gap-2 hover:opacity-95 transition-opacity ${FOCUS_DARK}`}
                            >
                              <span>Ver vaga e candidatar</span>
                              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                            </Link>
                          ) : linkInfo.url ? (
                            <a
                              href={linkInfo.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${
                                linkInfo.kind === 'direct' ? 'Ver vaga' : 'Buscar na fonte'
                              }: ${job.title}`}
                              className={`${headerBg} w-full rounded-full border border-[#1F1F1F] px-4 py-2.5 text-[12px] font-extrabold text-[#251823] inline-flex items-center justify-between gap-2 hover:opacity-95 transition-opacity ${FOCUS_DARK}`}
                            >
                              <span>
                                {linkInfo.kind === 'direct' ? 'Ver vaga' : 'Buscar na fonte'}
                              </span>
                              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span className="sr-only"> (abre em nova aba)</span>
                            </a>
                          ) : (
                            <span className="w-full rounded-full border border-[#DACECA] bg-[#FAF6F0] px-4 py-2.5 text-[12px] font-semibold text-[#57454F] inline-flex items-center justify-between">
                              Sem link
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => void handleAnalyzeCompatibility(job, linkInfo)}
                            className={`w-full rounded-full border border-[#1F1F1F] bg-[#FFFDFA] px-4 py-2 text-[12px] font-extrabold text-[#6B0F62] hover:bg-[#F4E7F1] transition-colors ${FOCUS_PLUM}`}
                          >
                            Analisar compatibilidade
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAdaptResume(job, linkInfo)}
                            className={`w-full rounded-full border border-[#1F1F1F] bg-[#9CC322] px-4 py-2 text-[12px] font-extrabold text-[#251823] hover:opacity-95 transition-opacity ${FOCUS_DARK}`}
                          >
                            Adaptar currículo à vaga
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
          </div>

          {totalPages > 1 && (
            <nav aria-label="Páginas" className="flex justify-center gap-2">
              <button
                type="button"
                aria-label="Página anterior"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
                className={`${pageButton} ${pageIdle}`}
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              {pages.map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-current={n === currentPage ? 'page' : undefined}
                  onClick={() => setPage(n)}
                  className={`${pageButton} ${
                    n === currentPage
                      ? 'bg-[#6B0F62] border-[#6B0F62] text-[#FFFDFA]'
                      : pageIdle
                  }`}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                aria-label="Próxima página"
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
                className={`${pageButton} ${pageIdle}`}
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}

export { Jobs as Vagas };
export default Jobs;