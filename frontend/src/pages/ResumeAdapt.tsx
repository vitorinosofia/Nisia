import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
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

interface AdaptLocationState {
  jobTitle?: string;
  jobDescription?: string;
  jobUrl?: string;
  returnTo?: string;
  resumeText?: string;
  matchedSkills?: MatchedSkill[];
  missingSkills?: MissingSkill[];
}

interface SavedResume {
  id: string;
  file_name: string;
  extracted_text: string;
}

type Priority = 'alta' | 'média' | 'baixa';

function normalizePriority(value?: string): Priority {
  const normalized = (value ?? '').trim().toLowerCase();
  if (normalized === 'alta') return 'alta';
  if (normalized === 'média' || normalized === 'media') return 'média';
  if (normalized === 'baixa') return 'baixa';
  return 'média';
}

const MAX_PDF_BYTES = 10 * 1024 * 1024;
const ADAPT_RESULT_STORAGE_KEY = 'nisia_adapt_result_v1';
const ADAPT_INPUT_STORAGE_KEY = 'nisia_adapt_input_v1';

function formatAdaptError(rawMessage: string): string {
  if (rawMessage === 'Failed to fetch') {
    return 'Não foi possível conectar ao backend Python (http://127.0.0.1:8000). Verifique se o uvicorn está rodando.';
  }
  const normalized = rawMessage.toLowerCase();
  if (
    normalized.includes('503') ||
    normalized.includes('unavailable') ||
    normalized.includes('high demand')
  ) {
    return 'O modelo de IA está com alta demanda no momento. Tente novamente em alguns segundos.';
  }
  return rawMessage || 'Não foi possível gerar a versão adaptada.';
}

export function ResumeAdapt() {
  const navigate = useNavigate();
  const { state } = useLocation() as { state?: AdaptLocationState | null };

  const initialPayload = (() => {
    if (state?.jobTitle || state?.jobDescription || state?.resumeText) return state;
    try {
      const raw = sessionStorage.getItem(ADAPT_INPUT_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AdaptLocationState) : null;
    } catch {
      return null;
    }
  })();

  const [savedResumes, setSavedResumes] = useState<SavedResume[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [activeFileName, setActiveFileName] = useState(
    initialPayload?.resumeText ? 'Currículo vindo da análise' : '',
  );
  const [originalResumeText, setOriginalResumeText] = useState(initialPayload?.resumeText ?? '');
  const [jobTitle, setJobTitle] = useState(initialPayload?.jobTitle ?? '');
  const [jobDescription, setJobDescription] = useState(initialPayload?.jobDescription ?? '');
  const [matchedSkills] = useState<MatchedSkill[]>(initialPayload?.matchedSkills ?? []);
  const [missingSkills] = useState<MissingSkill[]>(initialPayload?.missingSkills ?? []);

  const [consent, setConsent] = useState(Boolean(initialPayload?.resumeText && initialPayload?.jobDescription));
  const [extracting, setExtracting] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!state) return;
    if (state.resumeText) setOriginalResumeText(state.resumeText);
    if (state.jobTitle) setJobTitle(state.jobTitle);
    if (state.jobDescription) setJobDescription(state.jobDescription);
    if (state.resumeText && state.jobDescription) setConsent(true);
  }, [state]);

  useEffect(() => {
    const payload: AdaptLocationState = {
      jobTitle,
      jobDescription,
      resumeText: originalResumeText,
      matchedSkills,
      missingSkills,
      jobUrl: state?.jobUrl,
      returnTo: state?.returnTo,
    };
    try {
      sessionStorage.setItem(ADAPT_INPUT_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Persiste apenas em memória se o storage estiver indisponível.
    }
  }, [jobTitle, jobDescription, originalResumeText, matchedSkills, missingSkills, state?.jobUrl, state?.returnTo]);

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

      setSelectedResumeId((prevSelected) => {
        if (prevSelected || initialPayload?.resumeText) return prevSelected;
        setActiveFileName(data[0].file_name);
        setOriginalResumeText((prevText) => prevText.trim() || data[0].extracted_text);
        return data[0].id;
      });
    })();

    return () => {
      active = false;
    };
  }, [initialPayload?.resumeText]);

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

  async function handleGenerateDraft(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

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
        missing_skills: missingSkills.map((item) => ({
          ...item,
          priority: normalizePriority(item.priority),
        })),
      })) as AdaptResponse;

      const payload = {
        adaptResult: response,
        jobTitle: jobTitle.trim(),
        jobDescription: jobDescription.trim(),
        jobUrl: state?.jobUrl,
        returnTo: state?.returnTo || '/analise',
        originalResumeText: originalResumeText.trim(),
      };

      try {
        sessionStorage.setItem(ADAPT_RESULT_STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // segue com state de navegação se storage estiver indisponível
      }

      navigate('/curriculo/adaptar/resultado', { state: payload });
    } catch (err) {
      const rawMessage = err instanceof Error ? err.message : '';
      setErrorMsg(formatAdaptError(rawMessage));
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="w-full max-w-[1312px] mx-auto px-5 lg:px-0 py-6 sm:py-10 space-y-8 overflow-x-clip">
      <header className="space-y-2">
        <Link
          to={initialPayload?.returnTo || '/analise'}
          className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-[#6B0F62] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Voltar</span>
        </Link>

        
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
              Lacunas sem comprovação viram perguntas opcionais na próxima tela — nunca são inventadas no texto.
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
    </div>
  );
}