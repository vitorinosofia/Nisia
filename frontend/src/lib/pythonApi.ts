const API_BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '') ||
  'http://127.0.0.1:8000';

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(errText || `Erro HTTP ${res.status} em ${path}`);
  }

  return res.json() as Promise<T>;
}

export const pythonApi = {
  health: () => fetch(`${API_BASE_URL}/health`).then((r) => r.json()),

  async extractPdf(file: File) {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(`${API_BASE_URL}/extract-pdf`, {
      method: 'POST',
      body: form,
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(errText || 'Falha ao extrair PDF.');
    }
    return res.json();
  },

  analyzeResume: (payload: {
    resume_text: string;
    job_description: string;
    job_title?: string | null;
    job_url?: string | null;
  }) => postJson('/analyze-resume', payload),

  explainGap: (payload: {
    skill: string;
    reason: string;
    job_title?: string;
  }) => postJson<{ explanation: string }>('/explain-gap', payload),

  adaptResume: (payload: {
    resume_text: string;
    job_description: string;
    job_title?: string | null;
    matched_skills?: Array<{ skill: string; evidence: string }>;
    missing_skills?: Array<{ skill: string; reason: string; priority?: 'alta' | 'média' | 'baixa' }>;
  }) => postJson('/adapt-resume', payload),

  mergeResume: (payload: {
    adapted_resume_draft: string;
    answers: Array<{ gap: string; answer: string }>;
    job_title?: string | null;
  }) => postJson('/adapt-resume/merge', payload),

  exportResume: (payload: {
    final_resume_text: string;
    job_title?: string | null;
    incorporated_gaps?: string[];
    remaining_notes?: string[];
  }) => postJson('/adapt-resume/export', payload),

  async exportResumePdf(payload: {
    final_resume_text: string;
    job_title?: string | null;
    incorporated_gaps?: string[];
    remaining_notes?: string[];
  }): Promise<{ blob: Blob; filename: string }> {
    const res = await fetch(`${API_BASE_URL}/adapt-resume/export-pdf`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(errText || 'Falha ao gerar o PDF do currículo.');
    }

    const disposition = res.headers.get('Content-Disposition') || '';
    const match = disposition.match(/filename="([^"]+)"/i);
    const filename = match?.[1] || 'curriculo-adaptado-nisia.pdf';
    const blob = await res.blob();
    return { blob, filename };
  },

  async exportBuiltResumePdf(payload: {
    final_resume_text: string;
    job_title?: string | null;
  }): Promise<{ blob: Blob; filename: string }> {
    const res = await fetch(`${API_BASE_URL}/export-resume-pdf`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(errText || 'Falha ao gerar o PDF do currículo.');
    }

    const disposition = res.headers.get('Content-Disposition') || '';
    const match = disposition.match(/filename="([^"]+)"/i);
    const filename = match?.[1] || 'curriculo-nisia.pdf';
    return { blob: await res.blob(), filename };
  },
};