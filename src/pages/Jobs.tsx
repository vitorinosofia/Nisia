import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Briefcase, MapPin, RefreshCw, Search, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { PageHeader } from '../components/PageHeader';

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

const CATEGORIES = ['Todas', 'Frontend', 'Backend & Dados', 'QA & Dados', 'DevOps & Cloud'];

const TECH_KEYWORDS = [
  'frontend',
  'front-end',
  'react',
  'vue',
  'angular',
  'typescript',
  'javascript',
  'next.js',
  'backend',
  'back-end',
  'node',
  'python',
  'java',
  'golang',
  'full stack',
  'fullstack',
  'software',
  'developer',
  'engineer',
  'desenvolvedor',
  'programador',
  'qa',
  'quality assurance',
  'test',
  'dados',
  'data',
  'sql',
  'analytics',
  'devops',
  'cloud',
  'sre',
  'kubernetes',
  'docker',
  'api',
  'mobile',
  'ios',
  'android',
  'suporte técnico',
  'suporte tecnico',
  'sistemas',
  'tech',
  'ti',
];

function isTechJob(job: JobRow): boolean {
  const cat = (job.category || '').toLowerCase();
  if (
    cat.includes('tecnologia') ||
    cat.includes('frontend') ||
    cat.includes('backend') ||
    cat.includes('dados') ||
    cat.includes('qa') ||
    cat.includes('devops') ||
    cat.includes('software') ||
    cat.includes('engineering') ||
    cat.includes('data')
  ) {
    return true;
  }

  const text = `${job.title} ${job.description ?? ''}`.toLowerCase();
  return TECH_KEYWORDS.some((kw) => text.includes(kw));
}

function resolveTechBucket(job: JobRow): string {
  const text = `${job.category ?? ''} ${job.title} ${job.description ?? ''}`.toLowerCase();
  if (
    text.includes('frontend') ||
    text.includes('front-end') ||
    text.includes('react') ||
    text.includes('vue') ||
    text.includes('angular') ||
    text.includes('ui')
  ) {
    return 'Frontend';
  }
  if (
    text.includes('devops') ||
    text.includes('cloud') ||
    text.includes('sre') ||
    text.includes('kubernetes') ||
    text.includes('docker')
  ) {
    return 'DevOps & Cloud';
  }
  if (
    text.includes('qa') ||
    text.includes('quality') ||
    text.includes('dados') ||
    text.includes('data') ||
    text.includes('sql') ||
    text.includes('bi')
  ) {
    return 'QA & Dados';
  }
  return 'Backend & Dados';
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
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [search, setSearch] = useState('');

  async function loadJobs() {
    setLoading(true);
    const { data, error } = await supabase
      .from('jobs')
      .select('id, title, company, location, description, source_name, apply_url, category, posted_at, last_seen_at')
      .order('last_seen_at', { ascending: false })
      .limit(80);

    if (error) {
      setFeedback('Não foi possível carregar as vagas de TI agora.');
    } else {
      const techOnly = (data ?? []).filter(isTechJob);
      setJobs(techOnly);
    }
    setLoading(false);
  }

  useEffect(() => {
    void loadJobs();
  }, []);

  async function handleSyncJobs() {
    setSyncing(true);
    setFeedback(null);
    const query = search.trim() || 'frontend react backend software engineer';

    const { data, error } = await supabase.functions.invoke<SyncJobsResponse>('sync-jobs', {
      body: { query, include_adzuna: false },
    });

    if (error) {
      const detail = await readInvokeErrorDetail(error);
      setFeedback(`Falha ao sincronizar (${detail}). Exibindo vagas de TI salvas no banco.`);
    } else if (data?.error) {
      setFeedback(`Falha ao sincronizar (${data.error}). Exibindo vagas de TI salvas no banco.`);
    } else if (data?.rate_limited) {
      setFeedback(
        data.message ||
          'Sincronização já executada nas últimas 24 horas. Exibindo vagas salvas no banco.'
      );
      await loadJobs();
    } else if (typeof data?.synced === 'number' && data.synced > 0) {
      const summary = data.sources_summary
        ? ` (Gupy: ${data.sources_summary.gupy ?? 0} · JSearch: ${data.sources_summary.jsearch ?? 0})`
        : '';
      const partialNote = data.partial_failure ? ' Alguma fonte teve aviso parcial.' : '';
      setFeedback(`${data.synced} vagas sincronizadas${summary}.${partialNote}`);
      await loadJobs();
    } else {
      setFeedback(data?.message || 'Nenhuma vaga nova sincronizada. Exibindo vagas salvas no banco.');
      await loadJobs();
    }
    setSyncing(false);
  }

  const filtered = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return jobs.filter((job) => {
      const bucket = resolveTechBucket(job);
      const matchCategory = selectedCategory === 'Todas' || bucket === selectedCategory;
      if (!matchCategory) return false;
      if (!normalizedSearch) return true;

      const haystack = `${job.title} ${job.company ?? ''} ${job.location ?? ''} ${job.description ?? ''}`.toLowerCase();
      return haystack.includes(normalizedSearch);
    });
  }, [jobs, search, selectedCategory]);

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        eyebrow="Oportunidades · TI"
        title="Vagas de tecnologia"
        subtitle="Vagas focadas em TI salvas no banco. A análise leva a descrição da vaga e o link direto abre o anúncio original."
      />

      <section className="nisia-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#57454F] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por stack, cargo, empresa ou remota..."
              className="nisia-input pl-10"
            />
          </div>

          <button
            type="button"
            onClick={handleSyncJobs}
            disabled={syncing}
            className="nisia-btn-secondary shrink-0 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{syncing ? 'Sincronizando...' : 'Atualizar vagas TI'}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                  active
                    ? 'bg-[#6B0F62] text-[#FFFDFA] border-[#6B0F62]'
                    : 'bg-[#FAF6F0] text-[#251823] border-[#DACECA] hover:bg-[#F4E7F1]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {feedback && (
          <p className="text-xs font-semibold text-[#57454F] bg-[#F4E7F1] border border-[#DACECA] rounded-[12px] px-3.5 py-2">
            {feedback}
          </p>
        )}
      </section>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="nisia-card p-5 h-44 animate-pulse bg-[#FAF6F0]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="nisia-card p-6 text-center space-y-2">
          <p className="text-sm font-extrabold text-[#251823]">Nenhuma vaga de TI encontrada com esse filtro.</p>
          <p className="text-xs text-[#57454F]">
            Limpe a busca ou clique em <strong>Atualizar vagas TI</strong> para buscar novas oportunidades.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {filtered.map((job) => {
            const linkInfo = classifyJobUrl(job.apply_url);
            const bucket = resolveTechBucket(job);

            return (
              <article key={job.id} className="nisia-card p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#EFF5D7] text-[#354707]">
                      <Briefcase className="w-3 h-3" aria-hidden="true" />
                      {bucket}
                    </span>
                    <span className="text-[11px] font-bold text-[#57454F]">
                      Fonte: {job.source_name || 'Curadoria nísia'}
                    </span>
                  </div>

                  <h2 className="text-lg font-extrabold text-[#251823] leading-snug">
                    {job.title}
                  </h2>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#57454F] font-semibold">
                    <span>{job.company || 'Empresa não informada'}</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      {job.location || 'Remoto'}
                    </span>
                  </div>

                  {job.description && (
                    <p className="text-xs sm:text-sm text-[#57454F] line-clamp-3 leading-relaxed">
                      {job.description}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#DACECA] flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      navigate('/analise', {
                        state: {
                          jobTitle: job.title,
                          jobDescription: job.description ?? '',
                          jobUrl: linkInfo.kind === 'direct' ? linkInfo.url ?? '' : '',
                          sourceName: job.source_name ?? '',
                        },
                      })
                    }
                    className="nisia-btn-primary flex-1 min-w-[170px]"
                  >
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <span>Analisar compatibilidade</span>
                  </button>

                  {linkInfo.url && linkInfo.kind === 'direct' ? (
                    <a
                      href={linkInfo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="nisia-btn-secondary"
                    >
                      <span>Abrir vaga</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  ) : linkInfo.url && linkInfo.kind === 'search' ? (
                    <a
                      href={linkInfo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="nisia-btn-secondary"
                    >
                      <span>Buscar na fonte</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="text-[11px] font-semibold text-[#57454F] px-2">
                      Sem link direto
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export { Jobs as Vagas };
export default Jobs;