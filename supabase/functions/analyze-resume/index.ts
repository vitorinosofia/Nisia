import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const GEMINI_GENERATE_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';

const GEMINI_INTERACTIONS_URL =
  'https://generativelanguage.googleapis.com/v1beta/interactions';

const GEMINI_MODEL = 'gemini-3.5-flash-lite';

const ANALYSIS_SCHEMA = {
  type: 'OBJECT',
  required: [
    'match_score',
    'headline',
    'summary',
    'matched_skills',
    'missing_skills',
    'study_plan',
  ],
  properties: {
    match_score: { type: 'INTEGER' },
    headline: { type: 'STRING' },
    summary: { type: 'STRING' },
    matched_skills: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['skill', 'evidence'],
        properties: {
          skill: { type: 'STRING' },
          evidence: { type: 'STRING' },
        },
      },
    },
    missing_skills: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['skill', 'reason', 'priority'],
        properties: {
          skill: { type: 'STRING' },
          reason: { type: 'STRING' },
          priority: { type: 'STRING' },
        },
      },
    },
    study_plan: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['gap', 'duration', 'steps'],
        properties: {
          gap: { type: 'STRING' },
          duration: { type: 'STRING' },
          steps: { type: 'ARRAY', items: { type: 'STRING' } },
        },
      },
    },
  },
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function extractJsonObject(raw: string): string {
  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return cleaned.slice(firstBrace, lastBrace + 1);
  }
  return cleaned;
}

function normalizeResult(parsed: Record<string, unknown>) {
  return {
    match_score: Math.max(0, Math.min(100, Math.round(Number(parsed.match_score ?? 0)))),
    headline: String(parsed.headline || 'Resultado de compatibilidade'),
    summary: String(parsed.summary || 'Leitura baseada apenas nas evidências do currículo.'),
    matched_skills: Array.isArray(parsed.matched_skills) ? parsed.matched_skills : [],
    missing_skills: Array.isArray(parsed.missing_skills) ? parsed.missing_skills : [],
    study_plan: Array.isArray(parsed.study_plan) ? parsed.study_plan : [],
  };
}

async function tryGenerateContentJson(apiKey: string, prompt: string) {
  const res = await fetch(GEMINI_GENERATE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
        responseSchema: ANALYSIS_SCHEMA,
      },
    }),
  });

  const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!res.ok) {
    const errObj = data?.error as Record<string, unknown> | undefined;
    return {
      ok: false as const,
      status: res.status,
      message:
        (typeof errObj?.message === 'string' && errObj.message) ||
        `Erro HTTP ${res.status} no Gemini.`,
    };
  }

  const candidates = Array.isArray(data?.candidates) ? data.candidates : [];
  const first = candidates[0] as Record<string, unknown> | undefined;
  const content = first?.content as Record<string, unknown> | undefined;
  const parts = Array.isArray(content?.parts) ? content.parts : [];
  const rawText = parts
    .map((p) => (p && typeof p === 'object' ? String((p as Record<string, unknown>).text ?? '') : ''))
    .join('\n')
    .trim();

  try {
    const parsed = JSON.parse(extractJsonObject(rawText)) as Record<string, unknown>;
    return { ok: true as const, result: normalizeResult(parsed) };
  } catch {
    return { ok: false as const, status: 502, message: 'JSON inválido em generateContent.' };
  }
}

async function tryInteractionsJson(apiKey: string, prompt: string) {
  const res = await fetch(GEMINI_INTERACTIONS_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      model: GEMINI_MODEL,
      input: prompt,
    }),
  });

  const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!res.ok) {
    const errObj = data?.error as Record<string, unknown> | undefined;
    return {
      ok: false as const,
      status: res.status,
      message:
        (typeof errObj?.message === 'string' && errObj.message) ||
        `Erro HTTP ${res.status} no Interactions.`,
    };
  }

  const outputs = Array.isArray(data?.outputs) ? data.outputs : [];
  const rawText = outputs
    .map((o) => {
      if (!o || typeof o !== 'object') return '';
      const obj = o as Record<string, unknown>;
      if (typeof obj.text === 'string') return obj.text;
      if (Array.isArray(obj.content)) {
        return obj.content
          .map((c) => (c && typeof c === 'object' ? String((c as Record<string, unknown>).text ?? '') : ''))
          .join('\n');
      }
      return '';
    })
    .join('\n')
    .trim();

  try {
    const parsed = JSON.parse(extractJsonObject(rawText)) as Record<string, unknown>;
    return { ok: true as const, result: normalizeResult(parsed) };
  } catch {
    return {
      ok: false as const,
      status: 502,
      message: `Resposta do Gemini fora do formato JSON esperado. Trecho: ${rawText.slice(0, 180)}`,
    };
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Método não permitido.' }, 405);
  }

  try {
    let payload: Record<string, unknown>;
    try {
      payload = await req.json();
    } catch {
      return jsonResponse({ error: 'JSON inválido no corpo da requisição.' }, 400);
    }

    const resumeId = typeof payload.resume_id === 'string' ? payload.resume_id : null;
    const resumeText = typeof payload.resume_text === 'string' ? payload.resume_text.trim() : '';
    const jobDescription =
      typeof payload.job_description === 'string' ? payload.job_description.trim() : '';
    const jobTitle = typeof payload.job_title === 'string' ? payload.job_title.trim() : null;
    const jobUrl = typeof payload.job_url === 'string' ? payload.job_url.trim() : null;

    if (!resumeText || !jobDescription) {
      return jsonResponse(
        { error: 'Currículo e descrição da vaga são obrigatórios.' },
        400,
      );
    }

    const apiKey = Deno.env.get('GEMINI_API_KEY')?.trim();
    if (!apiKey) {
      return jsonResponse(
        { error: 'GEMINI_API_KEY não configurada nos Secrets.' },
        500,
      );
    }

    const prompt = `Você é um analisador de carreira da nísia.
Analise APENAS o que está explícito no CURRÍCULO versus a VAGA. Nunca invente experiências, cargos, formações ou habilidades.
Se a vaga for incompatível (ex.: Odontologia/CRO sem formação), use match_score baixo (0 a 20) e matched_skills [].

Responda APENAS com JSON válido seguindo o schema solicitado:
- match_score: inteiro de 0 a 100
- headline: título curto
- summary: resumo objetivo sem garantir contratação
- matched_skills: [{ "skill": "...", "evidence": "..." }]
- missing_skills: [{ "skill": "...", "reason": "...", "priority": "alta|média|baixa" }]
- study_plan: [{ "gap": "...", "duration": "45 min · Prática", "steps": ["..."] }]

Vaga: ${jobTitle ?? 'Não informada'}
URL: ${jobUrl ?? 'Não informada'}
Descrição:
${jobDescription}

Currículo:
${resumeText}`;

    // 1) Tenta generateContent com responseSchema nativo (JSON estrito)
    const primary = await tryGenerateContentJson(apiKey, prompt);
    let finalResult = primary.ok ? primary.result : null;
    let lastError = primary.ok ? '' : primary.message;

    // 2) Fallback para interactions se o projeto/chave só aceitar esse endpoint
    if (!finalResult) {
      const fallback = await tryInteractionsJson(apiKey, prompt);
      if (fallback.ok) {
        finalResult = fallback.result;
      } else {
        lastError = fallback.message || lastError;
      }
    }

    if (!finalResult) {
      return jsonResponse({ error: lastError || 'Resposta do Gemini fora do formato JSON esperado.' }, 502);
    }

    const authHeader = req.headers.get('Authorization');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
    if (authHeader && supabaseUrl && supabaseAnonKey) {
      try {
        const supabase = createClient(supabaseUrl, supabaseAnonKey, {
          global: { headers: { Authorization: authHeader } },
        });
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          await supabase.from('analyses').insert({
            user_id: user.id,
            resume_id: resumeId,
            job_title: jobTitle ?? jobUrl ?? 'Análise de vaga',
            job_description: jobDescription,
            match_score: finalResult.match_score,
            matched_skills: finalResult.matched_skills,
            missing_skills: finalResult.missing_skills,
            study_plan: finalResult.study_plan,
          });
        }
      } catch {
        // Não bloqueia o retorno da análise se o histórico falhar.
      }
    }

    return jsonResponse(finalResult, 200);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro interno na Edge Function.';
    return jsonResponse({ error: msg }, 500);
  }
});