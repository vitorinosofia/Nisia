import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from 'lucide-react';

interface MatchedSkill {
  skill: string;
  evidence: string;
}

interface MissingSkill {
  skill: string;
  reason: string;
  priority?: 'alta' | 'média' | 'baixa' | string;
}

interface StudyPlanItem {
  gap: string;
  duration?: string;
  steps: string[];
}

interface AnalysisResult {
  match_score?: number;
  headline?: string;
  summary?: string;
  matched_skills?: MatchedSkill[];
  missing_skills?: MissingSkill[];
  study_plan?: StudyPlanItem[];
}

interface ResultState {
  analysis?: AnalysisResult;
  jobTitle?: string;
  jobSubtitle?: string;
  jobUrl?: string;
  jobDescription?: string;
  resumeText?: string;
}

const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B0F62]';

const BADGE_COLORS = [
  'bg-[#F47B20]',
  'bg-[#F78AD0]',
  'bg-[#9CC322]',
];

export function Result() {
  const { state } = useLocation() as { state?: ResultState | null };
  const analysis = state?.analysis;

  const [openSteps, setOpenSteps] = useState<Record<number, boolean>>({ 0: true });

  if (!analysis || typeof analysis.match_score !== 'number') {
    return (
      <div className="w-full max-w-[900px] mx-auto px-5 py-10 space-y-4">
        <div className="bg-[#FFFDFA] border border-[#1F1F1F] rounded-[20px] p-6 space-y-3">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-[#6B0F62]">
            Análise / Resultado
          </p>
          <h1 className="text-[24px] font-extrabold text-[#251823]">
            Nenhuma análise carregada
          </h1>
          <p className="text-[14px] text-[#57454F]">
            Envie um currículo e uma vaga na tela de Análise para ver a pontuação, evidências e lacunas.
          </p>
          <div className="pt-2">
            <Link
              to="/analise"
              className={`nisia-btn-primary inline-flex items-center gap-2 ${FOCUS_RING}`}
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Ir para análise</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const clampedScore = Math.max(0, Math.min(100, Math.round(analysis.match_score)));
  const segments = 4;
  const filledSegments = Math.max(1, Math.round((clampedScore / 100) * segments));

  const matchedSkills = analysis.matched_skills ?? [];
  const missingSkills = analysis.missing_skills ?? [];
  const studyPlan = analysis.study_plan ?? [];

  function toggleStep(idx: number) {
    setOpenSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  }

  return (
    <div className="w-full max-w-[1312px] mx-auto px-5 lg:px-0 py-6 sm:py-10 space-y-8 sm:space-y-10 overflow-x-clip">
      <header className="space-y-1.5">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-[#6B0F62]">
          Análise / Resultado
        </p>
        <h1 className="text-[32px] sm:text-[46px] font-extrabold text-[#6B0F62] leading-[1.08] tracking-[-0.03em]">
          Seu resultado de compatibilidade
        </h1>
        <p className="text-[14px] text-[#57454F]">
          {state?.jobTitle || state?.jobSubtitle
            ? `Comparação com: ${state.jobTitle || state.jobSubtitle}. Esta leitura não garante contratação.`
            : 'Leitura baseada apenas nas evidências presentes no currículo informado.'}
        </p>
      </header>

      <section
        aria-label="Resumo da compatibilidade"
        className="bg-[#32112D] text-[#FAF6F0] border border-[#1F1F1F] rounded-[20px] p-5 sm:p-7 flex flex-col lg:flex-row items-stretch gap-5 sm:gap-7"
      >
        <div className="bg-[#9CC322] text-[#251823] border border-[#1F1F1F] rounded-[16px] px-6 py-5 flex flex-col justify-center shrink-0">
          <span className="text-[40px] sm:text-[48px] font-black leading-none tracking-[-0.03em]">
            {clampedScore}%
          </span>
          <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] mt-1.5">
            Compatibilidade
          </span>
        </div>

        <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="text-[22px] sm:text-[26px] font-extrabold text-[#FAF6F0] leading-tight">
              {analysis.headline || 'Compatibilidade por evidências'}
            </h2>
            <p className="text-[14px] text-[#FCE3F4] leading-relaxed">
              {analysis.summary ||
                'Esta leitura compara apenas o que consta no currículo com os requisitos informados.'}
            </p>
          </div>

          <div className="space-y-2">
            <div
              role="meter"
              aria-label="Nível de compatibilidade"
              aria-valuenow={clampedScore}
              aria-valuemin={0}
              aria-valuemax={100}
              className="grid grid-cols-4 gap-2"
            >
              {Array.from({ length: segments }).map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2.5 rounded-full ${
                    idx < filledSegments ? 'bg-[#9CC322]' : 'bg-[#5C2E55]'
                  }`}
                />
              ))}
            </div>

            {state?.jobUrl && (
              <a
                href={state.jobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 text-xs font-bold text-[#F78AD0] underline underline-offset-4 rounded ${FOCUS_RING}`}
              >
                <span>Abrir anúncio original da vaga</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="fit-section-title" className="space-y-4">
        <h2
          id="fit-section-title"
          className="text-[24px] sm:text-[30px] font-extrabold text-[#6B0F62] leading-[1.15] tracking-[-0.02em]"
        >
          Onde seu currículo se encaixa
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          <div className="bg-[#FFFDFA] border border-[#1F1F1F] rounded-[20px] overflow-hidden">
            <div className="bg-[#EFF5D7] border-b border-[#1F1F1F] px-5 py-3.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#354707]">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <h3 className="text-[16px] font-extrabold">Pontos compatíveis</h3>
              </div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#354707]">
                Com evidência
              </span>
            </div>

            <div className="p-5">
              {matchedSkills.length > 0 ? (
                <ul className="space-y-3">
                  {matchedSkills.map((item, idx) => (
                    <li
                      key={`${item.skill}-${idx}`}
                      className="rounded-[14px] border border-[#DACECA] bg-[#FAF6F0] p-3.5 space-y-1"
                    >
                      <p className="text-sm font-extrabold text-[#251823]">{item.skill}</p>
                      <p className="text-xs sm:text-sm text-[#57454F]">{item.evidence}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#57454F]">
                  Nenhuma evidência direta encontrada para os requisitos desta vaga.
                </p>
              )}
            </div>
          </div>

          <div className="bg-[#FFFDFA] border border-[#1F1F1F] rounded-[20px] overflow-hidden">
            <div className="bg-[#FCEBD9] border-b border-[#1F1F1F] px-5 py-3.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#6D310D]">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <h3 className="text-[16px] font-extrabold">O que falta desenvolver</h3>
              </div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#6D310D]">
                Sem evidência
              </span>
            </div>

            <div className="p-5">
              {missingSkills.length > 0 ? (
                <ul className="space-y-3">
                  {missingSkills.map((item, idx) => (
                    <li
                      key={`${item.skill}-${idx}`}
                      className="rounded-[14px] border border-[#DACECA] bg-[#FAF6F0] p-3.5 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-extrabold text-[#251823]">{item.skill}</p>
                        {item.priority && (
                          <span className="rounded-full px-2.5 py-0.5 text-[11px] font-bold bg-[#FCEBD9] text-[#6D310D]">
                            {item.priority}
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-[#57454F]">{item.reason}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#57454F]">
                  Nenhuma lacuna crítica identificada neste recorte.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {studyPlan.length > 0 && (
        <section
          aria-labelledby="study-plan-title"
          className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] bg-[#F4E7F1] border-y border-[#DACECA] py-8 sm:py-12 px-5"
        >
          <div className="max-w-[1312px] mx-auto space-y-5">
            <div className="space-y-1">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-[#6B0F62]">
                Seu plano de estudos
              </p>
              <h2
                id="study-plan-title"
                className="text-[28px] sm:text-[40px] font-extrabold text-[#6B0F62] leading-[1.08] tracking-[-0.03em]"
              >
                Transforme a lacuna em prática.
              </h2>
              <p className="text-[14px] text-[#57454F]">
                Abra as etapas para ver o que estudar e como praticar.
              </p>
            </div>

            <div className="space-y-3">
              {studyPlan.map((item, idx) => {
                const isOpen = Boolean(openSteps[idx]);
                const panelId = `study-step-panel-${idx}`;
                const badgeBg = BADGE_COLORS[idx % BADGE_COLORS.length];

                return (
                  <div
                    key={`${item.gap}-${idx}`}
                    className="bg-[#FFFDFA] border border-[#DACECA] rounded-[18px] overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleStep(idx)}
                      className={`w-full min-h-[56px] px-4 sm:px-6 py-4 flex items-center justify-between gap-3 text-left ${FOCUS_RING}`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          aria-hidden="true"
                          className={`inline-flex items-center justify-center w-9 h-8 rounded-[9px] ${badgeBg} border border-[#1F1F1F] text-[12px] font-extrabold text-[#251823] shrink-0`}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[15px] sm:text-[17px] font-extrabold text-[#251823] truncate">
                            {item.gap}
                          </p>
                          {item.duration && (
                            <p className="text-[12px] text-[#57454F] mt-0.5">{item.duration}</p>
                          )}
                        </div>
                      </div>

                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#6B0F62] shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#6B0F62] shrink-0" aria-hidden="true" />
                      )}
                    </button>

                    {isOpen && (
                      <div
                        id={panelId}
                        className="px-4 sm:px-6 pb-5 pt-1 pl-[62px] sm:pl-[74px]"
                      >
                        <ul className="space-y-2 text-[14px] text-[#57454F] leading-relaxed">
                          {item.steps.map((step, sIdx) => (
                            <li key={sIdx}>{step}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-1">
              <Link
                to="/analise"
                className={`min-h-[44px] inline-flex items-center gap-2 rounded-full border border-[#1F1F1F] bg-[#FFFDFA] px-5 text-[13px] font-bold text-[#251823] hover:bg-[#FAF6F0] transition-colors ${FOCUS_RING}`}
              >
                <span>Fazer nova análise</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="bg-[#9CC322] border border-[#1F1F1F] rounded-[20px] px-5 py-5 sm:px-7 sm:py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-[#251823]/80">
            Próximo passo
          </p>
          <h2 className="text-[20px] sm:text-[26px] font-extrabold text-[#6B0F62] leading-tight">
            Use este resultado para adaptar seu currículo
          </h2>
        </div>

        <Link
          to="/curriculo/adaptar"
          state={{
            jobTitle: state?.jobTitle || state?.jobSubtitle,
            jobDescription: state?.jobDescription,
            resumeText: state?.resumeText,
            matchedSkills,
            missingSkills,
          }}
          className={`min-h-[44px] inline-flex items-center gap-2 rounded-full border border-[#1F1F1F] bg-[#FFFDFA] px-5 text-[13px] font-extrabold text-[#251823] hover:bg-[#FAF6F0] transition-colors shrink-0 ${FOCUS_RING}`}
        >
          <span>Adaptar para esta vaga</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}

export { Result as Resultado };
export default Result;