import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const GUPY_SEARCH_URL = 'https://portal.gupy.io/api/job-search/jobs';
const JSEARCH_SEARCH_URL = 'https://jsearch.p.rapidapi.com/search';
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const GUPY_QUERIES = [
  'estágio desenvolvedor',
  'estágio TI',
  'desenvolvedor júnior',
  'analista de dados júnior',
  'QA júnior',
  'suporte técnico',
] as const;

const JSEARCH_QUERIES: Array<{ query: string; label: 'estagio_junior' | 'profissional_maduro' }> = [
  { query: 'estagio desenvolvedor TI Brasil', label: 'estagio_junior' },
  { query: 'desenvolvedor junior TI Brasil', label: 'estagio_junior' },
  { query: 'software engineer developer IT Brasil', label: 'profissional_maduro' },
  { query: 'analista de dados cloud devops Brasil', label: 'profissional_maduro' },
];

interface NormalizedJob {
  external_id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  source_name: string;
  apply_url: string;
  category: string;
  tags: string[];
  posted_at: string | null;
  last_seen_at: string;
}

interface SourceReport {
  source: 'gupy' | 'jsearch';
  query: string;
  status: number | null;
  fetched: number;
  saved: number;
  discarded: number;
  discard_reasons: Record<string, number>;
  error: string | null;
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function decodeHtmlEntities(input: string): string {
  const named: Record<string, string> = {
    '&nbsp;': ' ',
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&apos;': "'",
    '&ndash;': '–',
    '&mdash;': '—',
    '&aacute;': 'á',
    '&eacute;': 'é',
    '&iacute;': 'í',
    '&oacute;': 'ó',
    '&uacute;': 'ú',
    '&atilde;': 'ã',
    '&otilde;': 'õ',
    '&ccedil;': 'ç',
    '&Aacute;': 'Á',
    '&Eacute;': 'É',
    '&Iacute;': 'Í',
    '&Oacute;': 'Ó',
    '&Uacute;': 'Ú',
    '&Atilde;': 'Ã',
    '&Otilde;': 'Õ',
    '&Ccedil;': 'Ç',
  };

  return input
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&[a-zA-Z0-9#]+;/g, (entity) => named[entity] ?? ' ');
}

function cleanDescription(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return decodeHtmlEntities(raw)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1500);
}

function normalizeTitleCompanyKey(title: string, company: string): string {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  return `${norm(title)}::${norm(company)}`;
}

function isAllowedJobPortalUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;

    const host = parsed.hostname.toLowerCase();
    const isGupy = host === 'gupy.io' || host.endsWith('.gupy.io');
    const isLinkedIn = host === 'linkedin.com' || host.endsWith('.linkedin.com');

    if (!isGupy && !isLinkedIn) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function sanitizeHttpUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function inferCategoryAndTags(
  text: string,
  baseTags: string[],
): { category: string; tags: string[] } {
  const lower = text.toLowerCase();
  const tags = new Set<string>(baseTags.filter(Boolean));

  const tagMap: Array<[string, string]> = [
    ['react', 'react'],
    ['typescript', 'typescript'],
    ['javascript', 'javascript'],
    ['node', 'node'],
    ['python', 'python'],
    ['java', 'java'],
    ['sql', 'sql'],
    ['dados', 'dados'],
    ['data', 'dados'],
    ['qa', 'qa'],
    ['teste', 'qa'],
    ['suporte', 'suporte'],
    ['devops', 'devops'],
    ['cloud', 'cloud'],
    ['estágio', 'estagio'],
    ['estagio', 'estagio'],
    ['júnior', 'junior'],
    ['junior', 'junior'],
  ];

  for (const [needle, tag] of tagMap) {
    if (lower.includes(needle)) tags.add(tag);
  }

  let category = 'Backend & Dados';
  if (
    lower.includes('frontend') ||
    lower.includes('front-end') ||
    lower.includes('react') ||
    lower.includes('vue') ||
    lower.includes('angular')
  ) {
    category = 'Frontend';
  } else if (
    lower.includes('devops') ||
    lower.includes('cloud') ||
    lower.includes('sre') ||
    lower.includes('kubernetes') ||
    lower.includes('docker')
  ) {
    category = 'DevOps & Cloud';
  } else if (
    lower.includes('qa') ||
    lower.includes('quality') ||
    lower.includes('dados') ||
    lower.includes('data') ||
    lower.includes('sql') ||
    lower.includes('bi')
  ) {
    category = 'QA & Dados';
  }

  return { category, tags: Array.from(tags) };
}

function addDiscardReason(reasons: Record<string, number>, reason: string) {
  reasons[reason] = (reasons[reason] ?? 0) + 1;
}

async function fetchGupyQuery(
  jobName: string,
  state: string,
  nowIso: string,
): Promise<{ jobs: NormalizedJob[]; report: SourceReport }> {
  const discardReasons: Record<string, number> = {};
  const params = new URLSearchParams({
    jobName,
    limit: '50',
    offset: '0',
  });
  if (state) params.set('state', state);

  const url = `${GUPY_SEARCH_URL}?${params.toString()}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);

  let status: number | null = null;
  let payload: unknown = null;

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    status = res.status;
    payload = await res.json().catch(() => null);

    if (!res.ok) {
      const report: SourceReport = {
        source: 'gupy',
        query: jobName,
        status,
        fetched: 0,
        saved: 0,
        discarded: 0,
        discard_reasons: discardReasons,
        error: `HTTP ${res.status} ao consultar Gupy para "${jobName}"`,
      };
      console.error('[sync-jobs] source report:', JSON.stringify(report));
      return { jobs: [], report };
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Falha de rede na Gupy';
    const report: SourceReport = {
      source: 'gupy',
      query: jobName,
      status,
      fetched: 0,
      saved: 0,
      discarded: 0,
      discard_reasons: discardReasons,
      error: `${msg} ("${jobName}")`,
    };
    console.error('[sync-jobs] source report:', JSON.stringify(report));
    return { jobs: [], report };
  } finally {
    clearTimeout(timer);
  }

  const rawData =
    payload && typeof payload === 'object' && Array.isArray((payload as { data?: unknown }).data)
      ? (payload as { data: unknown[] }).data
      : [];

  const normalized: NormalizedJob[] = [];

  for (const item of rawData) {
    if (!item || typeof item !== 'object') {
      addDiscardReason(discardReasons, 'item_invalido');
      continue;
    }
    const rec = item as Record<string, unknown>;
    const id = rec.id;
    const title = typeof rec.name === 'string' ? rec.name.trim() : '';
    const company =
      typeof rec.careerPageName === 'string' && rec.careerPageName.trim()
        ? rec.careerPageName.trim()
        : 'Empresa não informada';

    if (!id || !title) {
      addDiscardReason(discardReasons, 'sem_id_ou_titulo');
      continue;
    }

    const applyUrl = isAllowedJobPortalUrl(rec.jobUrl);
    if (!applyUrl) {
      addDiscardReason(discardReasons, 'dominio_nao_permitido_ou_url_invalida');
      continue;
    }

    const workplaceType =
      typeof rec.workplaceType === 'string' ? rec.workplaceType.trim().toLowerCase() : '';
    const city = typeof rec.city === 'string' ? rec.city.trim() : '';
    const recState = typeof rec.state === 'string' ? rec.state.trim() : '';
    const location =
      workplaceType === 'remote'
        ? 'Remoto'
        : [city, recState].filter(Boolean).join(' · ') || 'Brasil';

    const description = cleanDescription(rec.description);
    const { category, tags } = inferCategoryAndTags(`${title} ${description}`, [
      'gupy',
      'ti',
      jobName,
    ]);
    const postedAt =
      typeof rec.publishedDate === 'string'
        ? rec.publishedDate
        : typeof rec.createdAt === 'string'
          ? rec.createdAt
          : null;

    normalized.push({
      external_id: `gupy:${String(id).trim()}`,
      title,
      company,
      location,
      description,
      source_name: 'Gupy',
      apply_url: applyUrl,
      category,
      tags,
      posted_at: postedAt,
      last_seen_at: nowIso,
    });
  }

  const discarded = Object.values(discardReasons).reduce((sum, n) => sum + n, 0);
  const report: SourceReport = {
    source: 'gupy',
    query: jobName,
    status,
    fetched: rawData.length,
    saved: normalized.length,
    discarded,
    discard_reasons: discardReasons,
    error: null,
  };

  console.log('[sync-jobs] source report:', JSON.stringify(report));
  return { jobs: normalized, report };
}

async function fetchJSearchQuery(
  query: string,
  label: 'estagio_junior' | 'profissional_maduro',
  apiKey: string,
  nowIso: string,
): Promise<{ jobs: NormalizedJob[]; report: SourceReport }> {
  const discardReasons: Record<string, number> = {};
  const params = new URLSearchParams({
    query,
    country: 'br',
    page: '1',
    num_pages: '1',
  });

  const url = `${JSEARCH_SEARCH_URL}?${params.toString()}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);

  let status: number | null = null;
  let payload: unknown = null;

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'X-RapidAPI-Key': apiKey,
        'X-RapidAPI-Host': 'jsearch.p.rapidapi.com',
        Accept: 'application/json',
      },
    });
    status = res.status;
    payload = await res.json().catch(() => null);

    if (!res.ok) {
      const report: SourceReport = {
        source: 'jsearch',
        query,
        status,
        fetched: 0,
        saved: 0,
        discarded: 0,
        discard_reasons: discardReasons,
        error: `HTTP ${res.status} ao consultar JSearch para "${query}"`,
      };
      console.error('[sync-jobs] source report:', JSON.stringify(report));
      return { jobs: [], report };
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Falha de rede no JSearch';
    const report: SourceReport = {
      source: 'jsearch',
      query,
      status,
      fetched: 0,
      saved: 0,
      discarded: 0,
      discard_reasons: discardReasons,
      error: `${msg} ("${query}")`,
    };
    console.error('[sync-jobs] source report:', JSON.stringify(report));
    return { jobs: [], report };
  } finally {
    clearTimeout(timer);
  }

  const rawData =
    payload && typeof payload === 'object' && Array.isArray((payload as { data?: unknown }).data)
      ? (payload as { data: unknown[] }).data
      : [];

  const normalized: NormalizedJob[] = [];

  for (const item of rawData) {
    if (!item || typeof item !== 'object') {
      addDiscardReason(discardReasons, 'item_invalido');
      continue;
    }
    const rec = item as Record<string, unknown>;
    const jobId = typeof rec.job_id === 'string' ? rec.job_id.trim() : '';
    const title = typeof rec.job_title === 'string' ? rec.job_title.trim() : '';
    const company =
      typeof rec.employer_name === 'string' && rec.employer_name.trim()
        ? rec.employer_name.trim()
        : 'Empresa não informada';

    if (!jobId || !title) {
      addDiscardReason(discardReasons, 'sem_id_ou_titulo');
      continue;
    }

    const applyUrl = sanitizeHttpUrl(rec.job_apply_link ?? rec.job_google_link);
    if (!applyUrl) {
      addDiscardReason(discardReasons, 'url_invalida');
      continue;
    }

    const isRemote = Boolean(rec.job_is_remote);
    const city = typeof rec.job_city === 'string' ? rec.job_city.trim() : '';
    const state = typeof rec.job_state === 'string' ? rec.job_state.trim() : '';
    const location = isRemote
      ? 'Remoto · Brasil'
      : [city, state, 'Brasil'].filter(Boolean).join(' · ') || 'Brasil';

    const description = cleanDescription(rec.job_description);
    const publisher =
      typeof rec.job_publisher === 'string' && rec.job_publisher.trim()
        ? rec.job_publisher.trim()
        : 'LinkedIn';

    const { category, tags } = inferCategoryAndTags(`${title} ${description}`, [
      'jsearch',
      'ti',
      label,
      publisher.toLowerCase(),
    ]);
    const postedAt =
      typeof rec.job_posted_at_datetime_utc === 'string'
        ? rec.job_posted_at_datetime_utc
        : null;

    normalized.push({
      external_id: `jsearch:${jobId}`,
      title,
      company,
      location,
      description,
      source_name: publisher,
      apply_url: applyUrl,
      category,
      tags,
      posted_at: postedAt,
      last_seen_at: nowIso,
    });
  }

  const discarded = Object.values(discardReasons).reduce((sum, n) => sum + n, 0);
  const report: SourceReport = {
    source: 'jsearch',
    query,
    status,
    fetched: rawData.length,
    saved: normalized.length,
    discarded,
    discard_reasons: discardReasons,
    error: null,
  };

  console.log('[sync-jobs] source report:', JSON.stringify(report));
  return { jobs: normalized, report };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return jsonResponse({ error: 'Método não permitido.' }, 405);

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse(
        { error: 'SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY ausentes na Edge Function.' },
        500,
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const { data: latestRow } = await supabase
      .from('jobs')
      .select('last_seen_at')
      .order('last_seen_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (latestRow?.last_seen_at) {
      const lastSyncMs = Date.parse(latestRow.last_seen_at);
      if (!Number.isNaN(lastSyncMs) && Date.now() - lastSyncMs < ONE_DAY_MS) {
        return jsonResponse(
          {
            synced: 0,
            rate_limited: true,
            last_seen_at: latestRow.last_seen_at,
            message: 'Sincronização já executada nas últimas 24 horas.',
          },
          200,
        );
      }
    }

    const body = (await req.json().catch(() => ({}))) as { state?: string };
    const state = typeof body.state === 'string' ? body.state.trim() : '';
    const nowIso = new Date().toISOString();

    const gupyResults = await Promise.all(
      GUPY_QUERIES.map((jobName) => fetchGupyQuery(jobName, state, nowIso)),
    );

    const jsearchApiKey = Deno.env.get('JSEARCH_API_KEY')?.trim();
    const jsearchResults = jsearchApiKey
      ? await Promise.all(
          JSEARCH_QUERIES.map((item) =>
            fetchJSearchQuery(item.query, item.label, jsearchApiKey, nowIso),
          ),
        )
      : [];

    const jsearchReports: SourceReport[] = jsearchApiKey
      ? jsearchResults.map((r) => r.report)
      : [
          {
            source: 'jsearch',
            query: 'brasil_ti',
            status: null,
            fetched: 0,
            saved: 0,
            discarded: 0,
            discard_reasons: {},
            error: 'JSEARCH_API_KEY não configurada nos Secrets do Supabase.',
          },
        ];

    const gupyReports = gupyResults.map((r) => r.report);
    const reports = [...gupyReports, ...jsearchReports];
    const failedSources = reports.filter((r) => r.error !== null);

    const { data: existingJobs, error: existingError } = await supabase
      .from('jobs')
      .select('title, company')
      .limit(2000);

    if (existingError) {
      console.warn('[sync-jobs] falha ao consultar duplicatas existentes:', existingError.message);
    }

    const seenTitleCompany = new Set<string>(
      (existingJobs ?? []).map((row) =>
        normalizeTitleCompanyKey(String(row.title ?? ''), String(row.company ?? '')),
      ),
    );

    const byExternalId = new Map<string, NormalizedJob>();
    for (const r of gupyResults) {
      for (const job of r.jobs) {
        seenTitleCompany.add(normalizeTitleCompanyKey(job.title, job.company));
        byExternalId.set(job.external_id, job);
      }
    }

    let jsearchSkippedDuplicates = 0;
    for (const r of jsearchResults) {
      for (const job of r.jobs) {
        const key = normalizeTitleCompanyKey(job.title, job.company);
        if (seenTitleCompany.has(key)) {
          jsearchSkippedDuplicates += 1;
          continue;
        }
        seenTitleCompany.add(key);
        byExternalId.set(job.external_id, job);
      }
    }

    const merged = Array.from(byExternalId.values());

    if (merged.length > 0) {
      const { error: upsertError } = await supabase
        .from('jobs')
        .upsert(merged, { onConflict: 'external_id' });

      if (upsertError) {
        console.error('[sync-jobs] upsert error:', upsertError.message);
        return jsonResponse(
          {
            synced: 0,
            error: `Falha no upsert em public.jobs: ${upsertError.message}`,
            failed_sources: failedSources,
            sources: reports,
          },
          500,
        );
      }
    }

    const gupySaved = gupyResults.reduce((sum, r) => sum + r.jobs.length, 0);
    const jsearchSaved = merged.filter((j) => j.external_id.startsWith('jsearch:')).length;

    return jsonResponse(
      {
        synced: merged.length,
        jsearch_skipped_duplicates: jsearchSkippedDuplicates,
        sources_summary: {
          gupy: gupySaved,
          jsearch: jsearchSaved,
        },
        partial_failure: failedSources.length > 0,
        failed_sources: failedSources,
        sources: reports,
        message:
          merged.length > 0
            ? `${merged.length} vagas sincronizadas (Gupy + JSearch).`
            : 'Nenhuma vaga nova sincronizada; cache mantido.',
      },
      200,
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro interno ao sincronizar vagas.';
    console.error('[sync-jobs] fatal error:', msg);
    return jsonResponse({ error: msg }, 500);
  }
});