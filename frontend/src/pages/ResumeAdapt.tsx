import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  FileText,
  Sparkles,
  Upload,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { pythonApi } from '../lib/pythonApi';

interface MatchedSkill {
  skill: string;
  evidence: string;
}

interface MissingSkill {
  skill: string;
  reason: string;
  priority?: 'alta' | 'média' | 'baixa';
}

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

interface AdaptLocationState {
  jobTitle?: string;
  jobDescription?: string;
  resumeText?: string;
  matchedSkills?: MatchedSkill[];
  missingSkills?: MissingSkill[];
}

interface SavedResume {
  id: string;
  file_name: string;
  extracted_text: string;
}

const MAX_PDF_BYTES = 10 * 1024 * 1024;

export function ResumeAdapt() {
  const navigate = useNavigate();
  const { state } = useLocation() as { state?: AdaptLocationState };

  const [savedResumes, setSavedResumes] = useState<SavedResume[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [activeFileName, setActiveFileName] = useState(
    state?.resumeText ? 'Currículo vindo da análise' : '',
  );
  const [originalResumeText, setOriginalResumeText] = useState(state?.resumeText ?? '');
  const [jobTitle, setJobTitle] = useState(state?.jobTitle ?? '');
  const [jobDescription, setJobDescription] = useState(state?.jobDescription ?? '');
  const [matchedSkills] = useState<MatchedSkill[]>(state?.matchedSkills ?? []);
  const [missingSkills] = useState<MissingSkill[]>(state?.missingSkills ?? []);

  const [consent, setConsent] = useState(Boolean(state?.resumeText && state?.jobDescription));
  const [extracting, setExtracting] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [merging, setMerging] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [adaptResult, setAdaptResult] = useState<AdaptResponse | null>(null);
  const [draftText, setDraftText] = useState('');
  const [gapAnswers, setGapAnswers] = useState<Record<string, string>>({});
  const [mergeResult, setMergeResult] = useState<MergeResponse | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || !active) return;

      const { data } = await supabase
        .from('resumes')
        .select('id, file_name, extracted_text')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (!active || !data || data.length === 0) return;
      setSavedResumes(data);

      if (!originalResumeText.trim()) {
        setSelectedResumeId(data[0].id);
        setActiveFileName(data[0].file_name);
        setOriginalResumeText(data[0].extracted_text);
      }
    })();

    return () => {
      active = false;
    };
  }, [originalResumeText]);

  async function handlePdfUpload(e: ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0];
    setErrorMsg(null);
    if (!picked) return;

    if (picked.type !== 'application/pdf') {
      setErrorMsg('Envie um arquivo PDF de até 10 MB.');
      return;
    }
    if (picked.size > MAX_PDF_BYTES) {
      setErrorMsg('O arquivo PDF ultrapassa o limite de 10 MB.');
      return;
    }

    setExtracting(true);
    setSelectedResumeId('');
    setActiveFileName(picked.name);

    try {
      const extracted = (await pythonApi.extractPdf(picked)) as {
        extracted_text?: string;
        file_name?: string;
      };
      if (!extracted?.extracted_text?.trim()) {
        throw new Error('Não foi possível extrair texto deste PDF.');
      }
      setOriginalResumeText(extracted.extracted_text);
      setActiveFileName(extracted.file_name || picked.name);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Falha ao extrair texto do PDF no servidor Python.',
      );
    } finally {
      setExtracting(false);
    }
  }

  function handleSelectSaved(id: string) {
    setSelectedResumeId(id);
    const found = savedResumes.find((r) => r.id === id);
    if (found) {
      setActiveFileName(found.file_name);
      setOriginalResumeText(found.extracted_text);
    }
  }

  function handleGoToDedicatedAdaptPage() {
    navigate('/curriculo/adaptar', {
      state: {
        jobTitle: jobTitle.trim() || undefined,
        jobDescription: jobDescription.trim() || undefined,
        resumeText: originalResumeText.trim() || undefined,
        matchedSkills,
        missingSkills,
      },
    });
  }

  async function handleGenerateDraft(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setMergeResult(null);

    if (!consent) {
      setErrorMsg('Marque a autorização de uso de dados para gerar a adaptação.');
      return;
    }
    if (originalResumeText.trim().length < 20) {
      setErrorMsg('Informe o texto do seu currículo (mínimo 20 caracteres).');
      return;
    }
    if (jobDescription.trim().length < 20) {
      setErrorMsg('Cole a descrição completa da vaga (mínimo 20 caracteres).');
      return;
    }

    setGenerating(true);
    try {
      const response = (await pythonApi.adaptResume({
        resume_text: originalResumeText.trim(),
        job_description: jobDescription.trim(),
        job_title: jobTitle.trim() || null,
        matched_skills: matchedSkills,
        missing_skills: missingSkills,
      })) as AdaptResponse;

      setAdaptResult(response);
      setDraftText(response.adapted_resume_draft);
      setGapAnswers({});
    } catch (err) {
      const rawMessage = err instanceof Error ? err.message : '';
      setErrorMsg(
        rawMessage === 'Failed to fetch'
          ? 'Não foi possível conectar ao backend Python (http://127.0.0.1:8000). Verifique se o uvicorn está rodando.'
          : rawMessage || 'Não foi possível gerar a versão adaptada.',
      );
    } finally {
      setGenerating(false);
    }
  }

  async function handleMergeAnswers() {
    if (!draftText.trim()) return;
    setErrorMsg(null);

    const answered = Object.entries(gapAnswers)
      .map(([gap, answer]) => ({ gap, answer: answer.trim() }))
      .filter((item) => item.answer.length > 0);

    if (answered.length === 0) {
      setErrorMsg('Preencha ao menos uma resposta confirmada antes de integrar ao currículo.');
      return;
    }

    setMerging(true);
    try {
      const merged = (await pythonApi.mergeResume({
        adapted_resume_draft: draftText.trim(),
        answers: answered,
        job_title: jobTitle.trim() || null,
      })) as MergeResponse;

      setMergeResult(merged);
      setDraftText(merged.final_resume_text);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível integrar as respostas agora.',
      );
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
        job_title: jobTitle.trim() || null,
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
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível gerar o PDF agora.',
      );
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="w-full max-w-[1312px] mx-auto px-5 lg:px-0 py-6 sm:py-10 space-y-8 overflow-x-clip">
      <header className="space-y-2">
        <Link
          to="/analise"
          className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-[#6B0F62] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Voltar para análise</span>
        </Link>

        <p className="text-[11px] sm:text-[12px] font-extrabold uppercase tracking-[0.09em] text-[#6B0F62]">
          Adaptação · Cópia segura
        </p>
        <h1 className="text-[35px] sm:text-[46px] lg:text-[57px] font-extrabold text-[#6B0F62] leading-[1.08] tracking-[-0.03em] lg:tracking-[-0.05em]">
          Adaptar currículo à vaga
        </h1>
        <p className="text-[14px] sm:text-[16px] text-[#57454F] leading-[1.45] max-w-2xl">
          Reorganizamos e ajustamos a linguagem das experiências que você já comprovou para melhorar a leitura da vaga — sem inventar habilidades e preservando seu currículo original.
        </p>
      </header>

      <form onSubmit={handleGenerateDraft} className="space-y-5 sm:space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          <section className="bg-[#FFFDFA] border border-[#1F1F1F] rounded-[20px] p-5 sm:p-7 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-8 h-7 rounded-[8px] bg-[#9CC322] border border-[#1F1F1F] text-[12px] font-extrabold text-[#251823] shrink-0">
                  01
                </span>
                <div>
                  <h2 className="text-[20px] sm:text-[23px] font-extrabold text-[#251823] leading-tight">
                    Currículo original
                  </h2>
                  <p className="text-[12px] text-[#57454F]">
                    Base fiel · seu arquivo original não será alterado
                  </p>
                </div>
              </div>

              {savedResumes.length > 0 && (
                <div>
                  <label htmlFor="adapt-saved-resume" className="sr-only">
                    Selecionar currículo salvo
                  </label>
                  <select
                    id="adapt-saved-resume"
                    value={selectedResumeId}
                    onChange={(e) => handleSelectSaved(e.target.value)}
                    className="nisia-input text-[13px]"
                  >
                    <option value="">Usar texto atual ou enviar outro PDF</option>
                    {savedResumes.map((r) => (
                      <option key={r.id} value={r.id}>
                        Salvo: {r.file_name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <label className="block border border-dashed border-[#6B0F62]/60 rounded-[14px] px-4 py-4 text-center cursor-pointer bg-[#FAF6F0]/60 hover:bg-[#F4E7F1]/50 transition-colors">
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handlePdfUpload}
                  className="sr-only"
                />
                <Upload className="w-4 h-4 mx-auto text-[#6B0F62] mb-1" aria-hidden="true" />
                <span className="block text-[13px] font-bold text-[#6B0F62]">
                  {extracting
                    ? 'Extraindo texto do PDF...'
                    : activeFileName
                      ? `Ativo: ${activeFileName} (trocar PDF)`
                      : 'Enviar currículo em PDF (até 10 MB)'}
                </span>
              </label>

              <div>
                <label
                  htmlFor="adapt-original-resume"
                  className="block text-[12px] font-extrabold text-[#6B0F62] mb-1.5"
                >
                  Conteúdo do currículo base
                </label>
                <textarea
                  id="adapt-original-resume"
                  rows={8}
                  value={originalResumeText}
                  onChange={(e) => setOriginalResumeText(e.target.value)}
                  placeholder="Cole aqui o texto do seu currículo original..."
                  className="nisia-input text-[13px] leading-[1.45] resize-y"
                />
              </div>
            </div>

            {matchedSkills.length > 0 && (
              <div className="rounded-[12px] bg-[#EFF5D7] px-3.5 py-2.5 text-[12px] text-[#354707] font-bold">
                {matchedSkills.length} ponto(s) compatível(is) trazido(s) da análise como evidência.
              </div>
            )}
          </section>

          <section className="bg-[#FFFDFA] border border-[#1F1F1F] rounded-[20px] p-5 sm:p-7 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-8 h-7 rounded-[8px] bg-[#F78AD0] border border-[#1F1F1F] text-[12px] font-extrabold text-[#251823] shrink-0">
                  02
                </span>
                <div>
                  <h2 className="text-[20px] sm:text-[23px] font-extrabold text-[#251823] leading-tight">
                    Vaga-alvo
                  </h2>
                  <p className="text-[12px] text-[#57454F]">
                    Palavras-chave e responsabilidades que orientam a adaptação
                  </p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="adapt-job-title"
                  className="block text-[12px] font-extrabold text-[#6B0F62] mb-1"
                >
                  Cargo da vaga
                </label>
                <input
                  id="adapt-job-title"
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="Ex.: Desenvolvedora Front-end Júnior"
                  className="nisia-input text-[13px]"
                />
              </div>

              <div>
                <label
                  htmlFor="adapt-job-description"
                  className="block text-[12px] font-extrabold text-[#6B0F62] mb-1.5"
                >
                  Descrição completa da vaga
                </label>
                <textarea
                  id="adapt-job-description"
                  rows={9}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Cole os requisitos, ferramentas e atividades da vaga..."
                  className="nisia-input text-[13px] leading-[1.45] resize-y"
                />
              </div>
            </div>

            <p className="text-[12px] text-[#57454F]">
              Lacunas sem comprovação viram perguntas opcionais abaixo — nunca são inventadas no texto.
            </p>
          </section>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-[14px] px-4 py-3 text-[13px] font-bold bg-[#FCEBD9] text-[#6D310D] border border-[#6D310D]/25"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="bg-[#F4E7F1] border border-[#DACECA] rounded-[18px] px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              required
              className="mt-0.5 w-4 h-4 rounded accent-[#6B0F62] shrink-0"
            />
            <span className="text-[12px] sm:text-[13px] leading-[1.4]">
              <strong className="font-extrabold text-[#251823] block">
                Autorizo o uso destes dados para gerar uma cópia adaptada. (Obrigatório)
              </strong>
              <span className="text-[#57454F]">
                Usaremos apenas as experiências presentes no currículo escolhido.
              </span>
            </span>
          </label>

          <button
            type="submit"
            disabled={generating || extracting}
            className="nisia-btn-primary w-full sm:w-auto shrink-0 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>{generating ? 'Gerando versão...' : 'Gerar versão para a vaga'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </form>

      {adaptResult && (
        <section aria-labelledby="adapted-draft-title" className="space-y-6 pt-2">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-[#FFFDFA] border border-[#1F1F1F] rounded-[20px] p-5 sm:p-6 space-y-3">
                <span className="inline-block rounded-full px-3 py-1 text-[11px] font-extrabold bg-[#EFF5D7] text-[#354707]">
                  Evidências priorizadas
                </span>
                <h2
                  id="adapted-draft-title"
                  className="text-[20px] font-extrabold text-[#251823]"
                >
                  O que foi destacado para a vaga
                </h2>
                {adaptResult.highlights_prioritized.length > 0 ? (
                  <ul className="space-y-2 text-[13px] text-[#57454F] leading-[1.45]">
                    {adaptResult.highlights_prioritized.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#354707] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[13px] text-[#57454F]">
                    Texto reorganizado mantendo fielmente as informações originais.
                  </p>
                )}
              </div>

              {adaptResult.missing_prompts.length > 0 && (
                <div className="bg-[#FFFDFA] border border-[#DACECA] rounded-[20px] p-5 sm:p-6 space-y-4">
                  <div className="space-y-1">
                    <span className="inline-block rounded-full px-3 py-1 text-[11px] font-extrabold bg-[#FCEBD9] text-[#6D310D]">
                      Lacunas opcionais
                    </span>
                    <h3 className="text-[18px] font-extrabold text-[#251823]">
                      Você já praticou algum destes pontos?
                    </h3>
                    <p className="text-[12px] text-[#57454F]">
                      Responda apenas se tiver experiência real. O que ficar em branco não entra no currículo.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {adaptResult.missing_prompts.map((prompt) => (
                      <div key={prompt.gap} className="space-y-1">
                        <label className="block text-[12px] font-extrabold text-[#251823]">
                          {prompt.gap}:{' '}
                          <span className="font-normal text-[#57454F]">{prompt.question}</span>
                        </label>
                        <input
                          type="text"
                          value={gapAnswers[prompt.gap] ?? ''}
                          onChange={(e) =>
                            setGapAnswers((prev) => ({
                              ...prev,
                              [prompt.gap]: e.target.value,
                            }))
                          }
                          placeholder={prompt.placeholder}
                          className="nisia-input text-[13px]"
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleMergeAnswers}
                    disabled={merging}
                    className="nisia-btn-secondary w-full disabled:opacity-50"
                  >
                    <span>
                      {merging ? 'Integrando respostas...' : 'Integrar respostas confirmadas'}
                    </span>
                  </button>

                  {mergeResult && mergeResult.remaining_notes.length > 0 && (
                    <div className="rounded-[12px] bg-[#FAF6F0] border border-[#DACECA] p-3 text-[12px] text-[#57454F] space-y-1">
                      <p className="font-extrabold text-[#251823]">Observações de revisão:</p>
                      {mergeResult.remaining_notes.map((note, idx) => (
                        <p key={idx}>• {note}</p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="lg:col-span-7 bg-[#FFFDFA] border border-[#1F1F1F] rounded-[20px] overflow-hidden">
              <div className="bg-[#9CC322] border-b border-[#1F1F1F] px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#251823]" aria-hidden="true" />
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#251823]">
                      Cópia adaptada · Editável
                    </p>
                    <h3 className="text-[17px] font-extrabold text-[#251823]">
                      Revise antes de copiar ou baixar
                    </h3>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleCopyText}
                    className="min-h-[40px] inline-flex items-center gap-1.5 bg-[#FFFDFA] text-[#251823] border border-[#1F1F1F] rounded-full px-4 text-[12px] font-bold hover:bg-[#FAF6F0]"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copiado!' : 'Copiar texto'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    disabled={exporting}
                    className="min-h-[40px] inline-flex items-center gap-1.5 bg-[#6B0F62] text-[#FFFDFA] border border-[#1F1F1F] rounded-full px-4 text-[12px] font-bold hover:opacity-95 disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{exporting ? 'Gerando PDF...' : 'Baixar PDF'}</span>
                  </button>
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-3">
                <label htmlFor="adapted-draft-editor" className="sr-only">
                  Texto do currículo adaptado
                </label>
                <textarea
                  id="adapted-draft-editor"
                  rows={16}
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  className="w-full rounded-[14px] bg-[#FAF6F0] border border-[#DACECA] p-4 text-[13px] sm:text-[14px] text-[#251823] leading-[1.55] focus:outline-none focus:border-[#6B0F62]"
                />
                <p className="text-[12px] text-[#57454F]">
                  {adaptResult.disclaimer ||
                    'Rascunho gerado apenas com base no currículo enviado; revise antes de usar.'}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#9CC322] border border-[#1F1F1F] rounded-[18px] px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <p className="text-[13px] font-extrabold text-[#251823]">
              Prefere abrir a adaptação em uma tela dedicada fora do fluxo atual?
            </p>
            <button
              type="button"
              onClick={handleGoToDedicatedAdaptPage}
              className="min-h-[44px] inline-flex items-center gap-1.5 bg-[#FFFDFA] text-[#251823] border border-[#1F1F1F] rounded-full px-5 text-[13px] font-bold hover:bg-[#FAF6F0]"
            >
              <span>Abrir página de adaptar currículo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}