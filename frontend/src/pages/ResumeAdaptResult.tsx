import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Check, Copy, Download, FileText } from 'lucide-react';
import { pythonApi } from '../lib/pythonApi';

interface MissingPrompt {
  gap: string;
  question: string;
  placeholder: string;
}

interface AdaptResponse {
  adapted_resume_draft: string;
  highlights_prioritized: string[];
  missing_prompts: MissingPrompt[];
  disclaimer?: string;
}

interface MergeResponse {
  final_resume_text: string;
  incorporated_gaps: string[];
  remaining_notes: string[];
}

interface AdaptResultState {
  adaptResult?: AdaptResponse;
  jobTitle?: string;
  jobDescription?: string;
  jobUrl?: string;
  returnTo?: string;
  originalResumeText?: string;
}

const ADAPT_RESULT_STORAGE_KEY = 'nisia_adapt_result_v1';

export function ResumeAdaptResult() {
  const { state } = useLocation() as { state?: AdaptResultState | null };

  const initialPayload = useMemo<AdaptResultState | null>(() => {
    if (state?.adaptResult) return state;
    try {
      const raw = sessionStorage.getItem(ADAPT_RESULT_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AdaptResultState) : null;
    } catch {
      return null;
    }
  }, [state]);

  const adaptResult = initialPayload?.adaptResult ?? null;
  const jobTitle = initialPayload?.jobTitle ?? '';

  const [draftText, setDraftText] = useState(adaptResult?.adapted_resume_draft ?? '');
  const [gapAnswers, setGapAnswers] = useState<Record<string, string>>({});
  const [mergeResult, setMergeResult] = useState<MergeResponse | null>(null);
  const [merging, setMerging] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!adaptResult) {
    return (
      <div className="w-full max-w-[900px] mx-auto px-5 py-10 space-y-4">
        <div className="bg-[#FFFDFA] border border-[#1F1F1F] rounded-[20px] p-6 space-y-3">
          <h1 className="text-[24px] font-extrabold text-[#251823]">
            Nenhuma versão adaptada encontrada
          </h1>
          <p className="text-[14px] text-[#57454F]">
            Volte para a tela de adaptação, preencha o currículo e a vaga e clique em Gerar versão para a vaga.
          </p>
          <Link to="/curriculo/adaptar" className="nisia-btn-primary inline-flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            <span>Ir para adaptar currículo</span>
          </Link>
        </div>
      </div>
    );
  }

  async function handleMergeAnswers() {
    if (!draftText.trim()) return;
    setErrorMsg(null);

    const answered = Object.entries(gapAnswers)
      .map(([gap, answer]) => ({ gap, answer: answer.trim() }))
      .filter((item) => item.answer.length > 0);

    if (answered.length === 0) {
      setErrorMsg('Preencha ao menos uma resposta confirmada antes de integrar.');
      return;
    }

    setMerging(true);
    try {
      const merged = (await pythonApi.mergeResume({
        adapted_resume_draft: draftText.trim(),
        answers: answered,
        job_title: jobTitle || null,
      })) as MergeResponse;
      setMergeResult(merged);
      setDraftText(merged.final_resume_text);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Falha ao integrar respostas.');
    } finally {
      setMerging(false);
    }
  }

  async function handleCopyText() {
    if (!draftText.trim()) return;
    await navigator.clipboard.writeText(draftText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  }

  async function handleDownloadPdf() {
    if (draftText.trim().length < 20) return;
    setExporting(true);
    setErrorMsg(null);
    try {
      const { blob, filename } = await pythonApi.exportResumePdf({
        final_resume_text: draftText.trim(),
        job_title: jobTitle || null,
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Falha ao gerar PDF.');
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="w-full max-w-[1312px] mx-auto px-5 lg:px-0 py-6 sm:py-10 space-y-6">
      <header className="space-y-2">
        <Link
          to="/curriculo/adaptar"
          state={{
            jobTitle,
            jobDescription: initialPayload?.jobDescription,
            jobUrl: initialPayload?.jobUrl,
            resumeText: initialPayload?.originalResumeText,
            returnTo: initialPayload?.returnTo || '/analise',
          }}
          className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-[#6B0F62] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar para edição de entrada</span>
        </Link>
        <h1 className="text-[32px] sm:text-[44px] font-extrabold text-[#6B0F62] leading-[1.08]">
          Currículo adaptado{jobTitle ? ` · ${jobTitle}` : ''}
        </h1>
      </header>

      {errorMsg && (
        <div className="rounded-[14px] px-4 py-3 text-[13px] font-bold bg-[#FCEBD9] text-[#6D310D] border border-[#6D310D]/25">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#FFFDFA] border border-[#1F1F1F] rounded-[20px] p-5 space-y-3">
            <h2 className="text-[19px] font-extrabold text-[#251823]">O que foi destacado</h2>
            <ul className="space-y-2 text-[13px] text-[#57454F]">
              {adaptResult.highlights_prioritized.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#354707] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {adaptResult.missing_prompts.length > 0 && (
            <div className="bg-[#FFFDFA] border border-[#DACECA] rounded-[20px] p-5 space-y-3">
              <h3 className="text-[18px] font-extrabold text-[#251823]">Lacunas opcionais</h3>
              {adaptResult.missing_prompts.map((p) => (
                <div key={p.gap} className="space-y-1">
                  <label className="block text-[12px] font-extrabold text-[#251823]">
                    {p.gap}: <span className="font-normal text-[#57454F]">{p.question}</span>
                  </label>
                  <input
                    type="text"
                    value={gapAnswers[p.gap] ?? ''}
                    onChange={(e) => setGapAnswers((prev) => ({ ...prev, [p.gap]: e.target.value }))}
                    placeholder={p.placeholder}
                    className="nisia-input text-[13px]"
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={handleMergeAnswers}
                disabled={merging}
                className="nisia-btn-secondary w-full disabled:opacity-50"
              >
                {merging ? 'Integrando...' : 'Integrar respostas confirmadas'}
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-[#FFFDFA] border border-[#1F1F1F] rounded-[20px] overflow-hidden">
          <div className="bg-[#9CC322] border-b border-[#1F1F1F] px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#251823]" />
              <h2 className="text-[17px] font-extrabold text-[#251823]">Cópia adaptada · Editável</h2>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCopyText}
                className="min-h-[40px] inline-flex items-center gap-1.5 bg-[#FFFDFA] text-[#251823] border border-[#1F1F1F] rounded-full px-4 text-[12px] font-bold"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copiado!' : 'Copiar texto'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={exporting}
                className="min-h-[40px] inline-flex items-center gap-1.5 bg-[#6B0F62] text-[#FFFDFA] border border-[#1F1F1F] rounded-full px-4 text-[12px] font-bold disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{exporting ? 'Gerando PDF...' : 'Baixar PDF'}</span>
              </button>
            </div>
          </div>

          <div className="p-5 space-y-2">
            <textarea
              rows={18}
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              className="w-full rounded-[14px] bg-[#FAF6F0] border border-[#DACECA] p-4 text-[13px] sm:text-[14px] text-[#251823] leading-[1.55] focus:outline-none focus:border-[#6B0F62]"
            />
            {mergeResult && mergeResult.remaining_notes.length > 0 && (
              <p className="text-[12px] text-[#57454F]">
                Observações: {mergeResult.remaining_notes.join(' · ')}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}