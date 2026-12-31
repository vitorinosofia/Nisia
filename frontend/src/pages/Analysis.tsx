import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Link2,
  Upload,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { pythonApi } from '../lib/pythonApi';

interface SavedResume {
  id: string;
  file_name: string;
  extracted_text: string;
}

interface AnaliseNavigationState {
  jobTitle?: string;
  jobDescription?: string;
  jobUrl?: string;
  sourceName?: string;
}

interface AnalysisApiResponse {
  match_score: number;
  headline?: string;
  summary?: string;
  matched_skills?: Array<{ skill: string; evidence: string }>;
  missing_skills?: Array<{ skill: string; reason: string; priority?: string }>;
  study_plan?: Array<{ gap: string; duration?: string; steps: string[] }>;
  detail?: string;
  error?: string;
}

const MAX_PDF_BYTES = 10 * 1024 * 1024;

const SAMPLE_JOB_DESCRIPTION =
  'Desenvolvedora Front-end Júnior · Nível júnior\nConstruir interfaces responsivas com React, TypeScript e Tailwind CSS, consumir APIs REST e versionar código com Git.';

const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B0F62]';

function extractApiErrorMessage(rawMsg: string, fallback: string): string {
  if (!rawMsg) return fallback;
  if (rawMsg === 'Failed to fetch') {
    return 'Não foi possível conectar ao servidor Python (http://127.0.0.1:8000). Verifique se o uvicorn está rodando.';
  }

  const jsonStart = rawMsg.indexOf('{');
  if (jsonStart !== -1) {
    try {
      const parsed = JSON.parse(rawMsg.slice(jsonStart)) as {
        detail?: string;
        error?: string;
      };
      if (parsed.detail) return String(parsed.detail);
      if (parsed.error) return String(parsed.error);
    } catch {
      // Mantém a mensagem original se não houver JSON válido
    }
  }

  return rawMsg;
}

export function Analise() {
  const navigate = useNavigate();
  const location = useLocation();
  const navState = (location.state as AnaliseNavigationState | null) ?? null;

  const hasIncomingJob = Boolean(
    navState?.jobDescription?.trim() || navState?.jobTitle?.trim() || navState?.jobUrl?.trim(),
  );

  const [savedResumes, setSavedResumes] = useState<SavedResume[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [activeFileName, setActiveFileName] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [showTextEditor, setShowTextEditor] = useState(false);
  const [extractionStatus, setExtractionStatus] = useState<
    'idle' | 'extracting' | 'done' | 'error'
  >('idle');

  const [jobTitle, setJobTitle] = useState(navState?.jobTitle?.trim() || '');
  const [jobUrl, setJobUrl] = useState(navState?.jobUrl?.trim() || '');
  const [jobDescription, setJobDescription] = useState(
    navState?.jobDescription?.trim() || SAMPLE_JOB_DESCRIPTION,
  );
  const [isUsingSample, setIsUsingSample] = useState(!navState?.jobDescription?.trim());

  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!navState) return;
    if (navState.jobTitle?.trim()) setJobTitle(navState.jobTitle.trim());
    if (navState.jobUrl?.trim()) setJobUrl(navState.jobUrl.trim());
    if (navState.jobDescription?.trim()) {
      setJobDescription(navState.jobDescription.trim());
      setIsUsingSample(false);
    }
  }, [navState?.jobTitle, navState?.jobUrl, navState?.jobDescription]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session?.user || !active) return;

        const { data, error } = await supabase
          .from('resumes')
          .select('id, file_name, extracted_text')
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false });

        if (!error && active && data && data.length > 0) {
          setSavedResumes(data);
          setSelectedResumeId((prev) => prev || data[0].id);
          setActiveFileName((prev) => prev || data[0].file_name);
          setResumeText((prev) => {
            if (prev.trim()) return prev;
            setExtractionStatus('done');
            return data[0].extracted_text;
          });
        }
      } catch {
        // Ignora erro de sessão/RLS na carga inicial para não travar a tela
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0];
    setErrorMsg('');
    if (!picked) return;

    const isPdf =
      picked.type === 'application/pdf' || picked.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setErrorMsg('Envie um arquivo PDF de até 10 MB.');
      e.target.value = '';
      return;
    }
    if (picked.size > MAX_PDF_BYTES) {
      setErrorMsg('O arquivo PDF ultrapassa o limite de 10 MB.');
      e.target.value = '';
      return;
    }

    setSelectedResumeId('');
    setActiveFileName(picked.name);
    setExtractionStatus('extracting');

    try {
      const extracted = (await pythonApi.extractPdf(picked)) as {
        extracted_text?: string;
        file_name?: string;
      };
      const text = extracted?.extracted_text?.trim() || '';
      setResumeText(text);

      if (text) {
        setActiveFileName(extracted.file_name || picked.name);
        setExtractionStatus('done');
      } else {
        setExtractionStatus('error');
        setShowTextEditor(true);
        setErrorMsg(
          'Não foi possível ler texto nesse PDF. Cole o conteúdo do seu currículo abaixo.',
        );
      }
    } catch (err) {
      setExtractionStatus('error');
      setShowTextEditor(true);
      const rawMsg = err instanceof Error ? err.message : '';
      const parsedMsg = extractApiErrorMessage(
        rawMsg,
        'Falha ao ler o PDF. Você pode colar o texto do currículo manualmente.',
      );
      setErrorMsg(
        rawMsg === 'Failed to fetch'
          ? 'Backend Python offline (porta 8000). Você pode colar o texto do currículo manualmente abaixo.'
          : parsedMsg,
      );
    } finally {
      e.target.value = '';
    }
  }

  function handleSelectSaved(id: string) {
    setSelectedResumeId(id);
    setErrorMsg('');
    const found = savedResumes.find((r) => r.id === id);
    if (found) {
      setActiveFileName(found.file_name);
      setResumeText(found.extracted_text);
      setExtractionStatus('done');
    } else {
      setActiveFileName('');
      setResumeText('');
      setExtractionStatus('idle');
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');

    if (!consent) {
      setErrorMsg('Marque a autorização de uso de dados para continuar.');
      return;
    }
    if (resumeText.trim().length < 20) {
      setShowTextEditor(true);
      setErrorMsg('Anexe seu currículo em PDF ou cole o texto completo no cartão 01.');
      return;
    }
    if (jobDescription.trim().length < 20) {
      setErrorMsg('Cole a descrição completa da vaga no cartão 02.');
      return;
    }

    setSubmitting(true);
    try {
      const resolvedTitle =
        jobTitle.trim() ||
        jobDescription.trim().split('\n')[0]?.slice(0, 80) ||
        'Vaga analisada';

      const analysisData = (await pythonApi.analyzeResume({
        resume_text: resumeText.trim(),
        job_description: jobDescription.trim(),
        job_title: resolvedTitle,
        job_url: jobUrl.trim() || linkedinUrl.trim() || null,
      })) as AnalysisApiResponse;

      if (analysisData?.detail || analysisData?.error) {
        throw new Error(String(analysisData.detail || analysisData.error));
      }

      if (!analysisData || typeof analysisData.match_score !== 'number') {
        throw new Error('A análise não retornou uma pontuação válida.');
      }

      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session?.user) {
          await supabase.from('analyses').insert({
            user_id: session.user.id,
            resume_id: selectedResumeId || null,
            job_title: resolvedTitle,
            job_description: jobDescription.trim(),
            match_score: Math.round(analysisData.match_score),
            matched_skills: analysisData.matched_skills ?? [],
            missing_skills: analysisData.missing_skills ?? [],
            study_plan: analysisData.study_plan ?? [],
          });
        }
      } catch {
        // Não bloqueia a navegação para /resultado
      }

      navigate('/resultado', {
        state: {
          analysis: analysisData,
          jobTitle: resolvedTitle,
          jobSubtitle: resolvedTitle,
          jobUrl: jobUrl.trim() || undefined,
          jobDescription: jobDescription.trim(),
          resumeText: resumeText.trim(),
        },
      });
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : '';
      setErrorMsg(
        extractApiErrorMessage(rawMsg, 'Não foi possível concluir a análise agora.'),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-[1312px] mx-auto px-5 lg:px-0 py-6 sm:py-10 space-y-8 sm:space-y-10 overflow-x-clip">
      <header className="space-y-2">
        <h1 className="text-[35px] sm:text-[46px] lg:text-[57px] font-extrabold text-[#6B0F62] leading-[1.08] tracking-[-0.03em] lg:tracking-[-0.05em]">
          Análise de compatibilidade
        </h1>
        <p className="text-[14px] sm:text-[16px] text-[#57454F] leading-[1.45] max-w-2xl">
          Compare seu currículo com uma vaga para entender seus pontos fortes e o que vale desenvolver.
        </p>
      </header>

      <form onSubmit={handleSubmit} noValidate className="space-y-5 sm:space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          <section
            aria-labelledby="card-01-title"
            className="bg-[#FFFDFA] border border-[#1F1F1F] rounded-[20px] p-5 sm:p-7 flex flex-col justify-between gap-4"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-flex items-center justify-center w-8 h-7 rounded-[8px] bg-[#F78AD0] border border-[#1F1F1F] text-[12px] font-extrabold text-[#251823] shrink-0"
                >
                  01
                </span>
                <h2
                  id="card-01-title"
                  className="text-[20px] sm:text-[23px] font-extrabold text-[#251823] leading-tight"
                >
                  Seu currículo
                </h2>
              </div>

              <p className="text-[13px] sm:text-[14px] text-[#57454F] leading-[1.4]">
                Envie um PDF do seu currículo (ou exportado do LinkedIn) ou cole o texto abaixo.
              </p>

              {savedResumes.length > 0 && (
                <div>
                  <label htmlFor="saved-resume" className="sr-only">
                    Selecionar currículo salvo
                  </label>
                  <select
                    id="saved-resume"
                    value={selectedResumeId}
                    onChange={(e) => handleSelectSaved(e.target.value)}
                    className={`nisia-input text-[13px] ${FOCUS_RING}`}
                  >
                    <option value="">Enviar novo PDF ou colar texto</option>
                    {savedResumes.map((r) => (
                      <option key={r.id} value={r.id}>
                        Salvo: {r.file_name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <label
                htmlFor="resume-pdf-upload"
                className={`block border border-dashed border-[#6B0F62]/60 rounded-[14px] px-4 py-6 sm:py-7 text-center cursor-pointer bg-[#FAF6F0]/60 hover:bg-[#F4E7F1]/50 transition-colors ${FOCUS_RING}`}
              >
                <input
                  id="resume-pdf-upload"
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleFileChange}
                  className="sr-only"
                />
                <Upload className="w-5 h-5 mx-auto text-[#6B0F62] mb-2" aria-hidden="true" />
                <span className="block text-[13px] sm:text-[14px] font-bold text-[#6B0F62]">
                  Arraste seu PDF aqui ou selecione um arquivo
                </span>
                <span className="block text-[11px] sm:text-[12px] text-[#57454F] mt-0.5">
                  PDF de até 10 MB
                </span>
              </label>

              <div className="relative">
                <label htmlFor="linkedin-url" className="sr-only">
                  Link do seu perfil no LinkedIn (opcional)
                </label>
                <Link2
                  className="w-4 h-4 text-[#57454F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="linkedin-url"
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="Link do seu perfil no LinkedIn (opcional)"
                  className={`w-full bg-[#FFFDFA] text-[#251823] placeholder:text-[#57454F] border border-[#DACECA] rounded-[12px] pl-10 pr-3.5 py-2.5 text-[13px] focus:outline-none focus:border-[#6B0F62] ${FOCUS_RING}`}
                />
              </div>
            </div>

            <div className="space-y-2.5 pt-1" aria-live="polite">
              {extractionStatus === 'extracting' && (
                <div className="rounded-[12px] bg-[#F4E7F1] px-3.5 py-2.5 text-[12px] font-bold text-[#6B0F62]">
                  Extraindo texto do PDF...
                </div>
              )}

              {extractionStatus === 'done' && (
                <div className="rounded-[12px] bg-[#EFF5D7] px-3.5 py-2.5 flex items-center gap-2.5 text-[#354707]">
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-[12px] font-extrabold leading-tight">
                      Currículo ativo · Extração concluída
                    </p>
                    <p className="text-[11px] truncate">
                      {activeFileName || 'Texto do currículo preenchido'}
                    </p>
                  </div>
                </div>
              )}

              <button
                type="button"
                aria-expanded={showTextEditor}
                aria-controls="resume-text"
                onClick={() => setShowTextEditor((prev) => !prev)}
                className={`inline-flex items-center gap-1 text-[12px] font-bold text-[#6B0F62] hover:underline rounded ${FOCUS_RING}`}
              >
                <span>
                  {showTextEditor
                    ? 'Ocultar texto do currículo'
                    : 'Colar ou revisar texto do currículo'}
                </span>
                {showTextEditor ? (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>

              {showTextEditor && (
                <div>
                  <label htmlFor="resume-text" className="sr-only">
                    Texto do currículo
                  </label>
                  <textarea
                    id="resume-text"
                    rows={5}
                    value={resumeText}
                    onChange={(e) => {
                      setResumeText(e.target.value);
                      if (e.target.value.trim()) {
                        setExtractionStatus('done');
                        if (!activeFileName) setActiveFileName('Texto informado manualmente');
                      } else {
                        setExtractionStatus('idle');
                      }
                    }}
                    placeholder="Cole aqui o conteúdo do seu currículo..."
                    className={`nisia-input text-[13px] resize-y ${FOCUS_RING}`}
                  />
                </div>
              )}
            </div>
          </section>

          <section
            aria-labelledby="card-02-title"
            className="bg-[#FFFDFA] border border-[#1F1F1F] rounded-[20px] p-5 sm:p-7 flex flex-col justify-between gap-4"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="inline-flex items-center justify-center w-8 h-7 rounded-[8px] bg-[#9CC322] border border-[#1F1F1F] text-[12px] font-extrabold text-[#251823] shrink-0"
                  >
                    02
                  </span>
                  <h2
                    id="card-02-title"
                    className="text-[20px] sm:text-[23px] font-extrabold text-[#251823] leading-tight"
                  >
                    A vaga que você quer
                  </h2>
                </div>
                {hasIncomingJob && (
                  <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#EFF5D7] text-[#354707]">
                    Preenchida da vaga
                  </span>
                )}
              </div>

              <p className="text-[13px] sm:text-[14px] text-[#57454F] leading-[1.4]">
                Cole a descrição completa, incluindo requisitos e atividades.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="job-title"
                    className="block text-[11px] font-extrabold text-[#6B0F62] mb-1"
                  >
                    Cargo da vaga
                  </label>
                  <input
                    id="job-title"
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="Ex.: Desenvolvedora Front-end Júnior"
                    className={`nisia-input text-[13px] ${FOCUS_RING}`}
                  />
                </div>
                <div>
                  <label
                    htmlFor="job-url"
                    className="block text-[11px] font-extrabold text-[#6B0F62] mb-1"
                  >
                    Link direto da vaga
                  </label>
                  <input
                    id="job-url"
                    type="url"
                    value={jobUrl}
                    onChange={(e) => setJobUrl(e.target.value)}
                    placeholder="https://..."
                    className={`nisia-input text-[13px] ${FOCUS_RING}`}
                  />
                </div>
              </div>

              <div className="rounded-[14px] bg-[#FAF6F0] border border-[#DACECA] p-3.5 sm:p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="job-description"
                    className="text-[12px] font-extrabold text-[#6B0F62]"
                  >
                    Descrição da vaga
                  </label>
                  {isUsingSample && (
                    <button
                      type="button"
                      onClick={() => {
                        setJobDescription('');
                        setIsUsingSample(false);
                      }}
                      className={`text-[11px] font-bold text-[#57454F] hover:text-[#6B0F62] underline rounded ${FOCUS_RING}`}
                    >
                      Limpar exemplo
                    </button>
                  )}
                </div>

                <textarea
                  id="job-description"
                  rows={6}
                  value={jobDescription}
                  onChange={(e) => {
                    setJobDescription(e.target.value);
                    setIsUsingSample(false);
                  }}
                  placeholder="Cole aqui o título, requisitos e atividades da vaga..."
                  className={`w-full bg-transparent text-[13px] sm:text-[14px] text-[#251823] leading-[1.45] resize-y ${FOCUS_RING}`}
                />
              </div>
            </div>

            <p className="text-[12px] text-[#57454F]">
              {isUsingSample
                ? 'Exemplo de TI preenchido para demonstrar a análise.'
                : 'A análise compara apenas o que está escrito no currículo com os requisitos acima.'}
            </p>
          </section>
        </div>

        {errorMsg && (
          <div
            role="alert"
            aria-live="assertive"
            className="flex items-center gap-2.5 rounded-[14px] px-4 py-3 text-[13px] font-bold bg-[#FCEBD9] text-[#6D310D] border border-[#6D310D]/25"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="bg-[#F4E7F1] border border-[#DACECA] rounded-[18px] px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <label htmlFor="consent-checkbox" className="flex items-start gap-3 cursor-pointer">
            <input
              id="consent-checkbox"
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              required
              className={`mt-0.5 w-4 h-4 rounded accent-[#6B0F62] shrink-0 ${FOCUS_RING}`}
            />
            <span className="text-[12px] sm:text-[13px] leading-[1.4]">
              <strong className="font-extrabold text-[#251823] block">
                Autorizo o uso dos meus dados para esta análise. (Obrigatório)
              </strong>
              <span className="text-[#57454F]">
                Saiba como seus dados são usados no{' '}
                <Link to="/perfil" className={`underline hover:text-[#6B0F62] rounded ${FOCUS_RING}`}>
                  Aviso de Privacidade
                </Link>
                .
              </span>
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting || extractionStatus === 'extracting'}
            className={`nisia-btn-primary w-full sm:w-auto shrink-0 disabled:opacity-50 ${FOCUS_RING}`}
          >
            <span>{submitting ? 'Analisando...' : 'Analisar compatibilidade'}</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </form>

      <section aria-labelledby="curriculum-tools-title" className="space-y-4 pt-2">
        <h2
          id="curriculum-tools-title"
          className="text-[24px] sm:text-[30px] font-extrabold text-[#6B0F62] leading-[1.15] tracking-[-0.02em]"
        >
          Ferramentas de currículo
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          <div className="bg-[#F78AD0] border border-[#1F1F1F] rounded-[20px] p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-1.5">
              <h3 className="text-[18px] sm:text-[21px] font-extrabold text-[#251823]">
                Ainda não tem currículo?
              </h3>
              <p className="text-[13px] sm:text-[14px] text-[#251823]/85 leading-[1.4]">
                Conte o que você já fez e organize suas experiências em um currículo profissional.
              </p>
            </div>
            <div>
              <Link
                to="/curriculo/montar"
                state={{
                  returnTo: '/analise',
                  goal: jobTitle.trim() || undefined,
                }}
                className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-[#FFFDFA] text-[#251823] border border-[#1F1F1F] rounded-full px-5 text-[13px] font-bold hover:bg-[#FAF6F0] transition-colors ${FOCUS_RING}`}
              >
                <span>Montar meu currículo</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="bg-[#9CC322] border border-[#1F1F1F] rounded-[20px] p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-1.5">
              <h3 className="text-[18px] sm:text-[21px] font-extrabold text-[#251823]">
                Já tem uma vaga em mente?
              </h3>
              <p className="text-[13px] sm:text-[14px] text-[#251823]/85 leading-[1.4]">
                Crie uma versão do seu currículo que destaque experiências relevantes para a vaga.
              </p>
            </div>
            <div>
              <Link
                to="/curriculo/adaptar"
                state={{ returnTo: '/analise' }}
                className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-[#FFFDFA] text-[#251823] border border-[#1F1F1F] rounded-full px-5 text-[13px] font-bold hover:bg-[#FAF6F0] transition-colors ${FOCUS_RING}`}
              >
                <span>Adaptar currículo à vaga</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}