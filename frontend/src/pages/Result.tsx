import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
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

export interface ResultState {
  analysis?: AnalysisResult;
  jobTitle?: string;
  jobSubtitle?: string;
  jobUrl?: string;
  jobDescription?: string;
  resumeText?: string;
}

export function Result() {
  const { state } = useLocation() as { state?: ResultState };
  const analysis = state?.analysis;

  const rawScore = typeof analysis?.match_score === 'number' ? analysis.match_score : 75;
  const clampedScore = Math.max(0, Math.min(100, Math.round(rawScore)));

  const totalSegments = 4;
  const filledSegments = Math.max(
    clampedScore > 0 ? 1 : 0,
    Math.min(totalSegments, Math.round((clampedScore / 100) * totalSegments)),
  );

  const resolvedJobTitle =
    state?.jobTitle?.trim() || state?.jobSubtitle?.trim() || undefined;

  const scoreHeadline =
    analysis?.headline ||
    (clampedScore >= 70
      ? 'Boa compatibilidade inicial'
      : clampedScore >= 40
        ? 'Compatibilidade parcial'
        : 'Baixa compatibilidade atual');

  const matchedSkills: MatchedSkill[] = analysis?.matched_skills ?? [];
  const missingSkills: MissingSkill[] = analysis?.missing_skills ?? [];
  const studyPlan: StudyPlanItem[] = analysis?.study_plan ?? [];

  const [openSteps, setOpenSteps] = useState<Record<number, boolean>>({ 0: true });

  function toggleStep(idx: number) {
    setOpenSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  }

  return (
    <div className="w-full space-y-8 sm:space-y-10 overflow-x-clip">
      <div className="w-full max-w-[1312px] mx-auto px-5 lg:px-0 pt-6 sm:pt-10 space-y-7 sm:space-y-9">
        <header className="space-y-2">
          <p className="text-[11px] sm:text-[12px] font-extrabold uppercase tracking-[0.09em] text-[#6B0F62]">
            Análise / Resultado
          </p>
          <h1 className="text-[35px] sm:text-[46px] lg:text-[57px] font-extrabold text-[#6B0F62] leading-[1.08] tracking-[-0.03em] lg:tracking-[-0.05em]">
            Seu resultado de compatibilidade
          </h1>
          <p className="text-[13px] sm:text-[15px] text-[#57454F] leading-[1.4]">
            {resolvedJobTitle
              ? `${resolvedJobTitle} · Leitura baseada apenas nas evidências do currículo`
              : 'Leitura baseada apenas nas evidências presentes no currículo informado'}
          </p>
        </header>

        <section
          aria-label="Pontuação de compatibilidade"
          className="bg-[#32112D] border border-[#1F1F1F] rounded-[20px] p-5 sm:p-7 flex flex-col md:flex-row items-stretch md:items-center gap-5 sm:gap-7"
        >
          <div className="bg-[#9CC322] text-[#251823] rounded-[16px] px-6 py-5 sm:px-7 sm:py-6 flex flex-col justify-center shrink-0 md:min-w-[205px]">
            <span className="Slackey text-[44px] sm:text-[56px] font-extrabold leading-none tracking-[-0.04em]">
              {clampedScore}%
            </span>
            <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.08em] mt-2">
              Compatibilidade
            </span>
          </div>

          <div className="flex-1 space-y-3.5 min-w-0">
            <div className="space-y-1.5">
              <h2 className="text-[22px] sm:text-[28px] font-extrabold text-[#FAF6F0] leading-[1.15]">
                {scoreHeadline}
              </h2>
              <p className="text-[13px] sm:text-[14px] text-[#F4DDED] leading-[1.45]">
                {analysis?.summary ||
                  'Esta leitura compara apenas o que foi encontrado no currículo com os requisitos da vaga. A pontuação não garante contratação.'}
              </p>
            </div>

            <div
              role="meter"
              aria-valuenow={clampedScore}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Barra segmentada de compatibilidade"
              className="grid grid-cols-4 gap-2 pt-1"
            >
              {Array.from({ length: totalSegments }).map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 rounded-full ${
                    idx < filledSegments ? 'bg-[#9CC322]' : 'bg-[#5B2E54]'
                  }`}
                />
              ))}
            </div>

            {state?.jobUrl && (
              <div className="pt-1">
                <a
                  href={state.jobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F78AD0] underline underline-offset-4 hover:text-[#FAF6F0]"
                >
                  <span>Abrir anúncio original da vaga</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        </section>

        <section aria-labelledby="fit-section-title" className="space-y-4">
          <h2
            id="fit-section-title"
            className="text-[24px] sm:text-[30px] font-extrabold text-[#6B0F62] leading-[1.15] tracking-[-0.02em]"
          >
            Onde seu currículo se encaixa
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 items-start">
            <div className="bg-[#FFFDFA] border border-[#DACECA] rounded-[18px] overflow-hidden">
              <div className="bg-[#EFF5D7] px-5 py-3.5 flex items-center gap-2 text-[#354707] border-b border-[#DACECA]/60">
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <h3 className="text-[16px] sm:text-[18px] font-extrabold">
                  Pontos compatíveis
                </h3>
              </div>

              <div className="p-5 sm:p-6">
                {matchedSkills.length > 0 ? (
                  <ul className="space-y-4">
                    {matchedSkills.map((item, idx) => (
                      <li key={`${item.skill}-${idx}`} className="space-y-0.5">
                        <p className="text-[14px] font-extrabold text-[#251823]">
                          {item.skill}
                        </p>
                        <p className="text-[13px] text-[#57454F] leading-[1.4]">
                          “{item.evidence}”
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[13px] sm:text-[14px] text-[#57454F] leading-[1.45]">
                    Nenhuma evidência direta foi encontrada para os requisitos desta vaga no currículo informado.
                  </p>
                )}
              </div>
            </div>

            <div className="bg-[#FFFDFA] border border-[#DACECA] rounded-[18px] overflow-hidden">
              <div className="bg-[#FCEBD9] px-5 py-3.5 flex items-center gap-2 text-[#6D310D] border-b border-[#DACECA]/60">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <h3 className="text-[16px] sm:text-[18px] font-extrabold">
                  O que falta desenvolver
                </h3>
              </div>

              <div className="p-5 sm:p-6">
                {missingSkills.length > 0 ? (
                  <ul className="space-y-4">
                    {missingSkills.map((item, idx) => (
                      <li key={`${item.skill}-${idx}`} className="space-y-0.5">
                        <p className="text-[14px] font-extrabold text-[#251823]">
                          {item.skill}
                        </p>
                        <p className="text-[13px] text-[#57454F] leading-[1.4]">
                          {item.reason}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[13px] sm:text-[14px] text-[#57454F] leading-[1.45]">
                    Nenhuma lacuna relevante identificada para os requisitos informados.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      <section
        aria-labelledby="study-plan-title"
        className="w-full bg-[#F4E7F1] border-y border-[#DACECA] py-8 sm:py-11"
      >
        <div className="w-full max-w-[1312px] mx-auto px-5 lg:px-0 space-y-5 sm:space-y-6">
          <div className="space-y-1.5">
            <p className="text-[11px] sm:text-[12px] font-extrabold uppercase tracking-[0.09em] text-[#6B0F62]">
              Seu plano de estudos
            </p>
            <h2
              id="study-plan-title"
              className="text-[28px] sm:text-[36px] lg:text-[42px] font-extrabold text-[#6B0F62] leading-[1.1] tracking-[-0.03em]"
            >
              Transforme a lacuna em prática.
            </h2>
            <p className="text-[13px] sm:text-[15px] text-[#57454F]">
              Abra as etapas para ver o que estudar e como praticar.
            </p>
          </div>

          {studyPlan.length > 0 ? (
            <div className="space-y-3">
              {studyPlan.map((item, idx) => {
                const isOpen = Boolean(openSteps[idx]);
                const badgeBg = idx % 2 === 0 ? 'bg-[#F47B20]' : 'bg-[#F78AD0]';
                const stepNumber = String(idx + 1).padStart(2, '0');

                return (
                  <div
                    key={`${item.gap}-${idx}`}
                    className="bg-[#FFFDFA] border border-[#DACECA] rounded-[16px] overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleStep(idx)}
                      className="w-full px-4 py-4 sm:px-5 sm:py-4 flex items-center justify-between gap-3 text-left hover:bg-[#FAF6F0]/60 transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`w-8 h-7 rounded-[8px] ${badgeBg} border border-[#1F1F1F] inline-flex items-center justify-center text-[11px] font-extrabold text-[#251823] shrink-0`}
                        >
                          {stepNumber}
                        </span>
                        <div className="min-w-0">
                          <span className="block text-[14px] sm:text-[15px] font-extrabold text-[#251823] truncate">
                            {item.gap}
                          </span>
                          <span className="block text-[11px] sm:text-[12px] text-[#57454F]">
                            {item.duration || `Etapa ${idx + 1} · Prática guiada`}
                          </span>
                        </div>
                      </div>

                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#6B0F62] shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#6B0F62] shrink-0" aria-hidden="true" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="px-4 pb-4 sm:px-5 sm:pb-5 pl-14 sm:pl-16 space-y-3">
                        <ul className="space-y-1.5 text-[13px] sm:text-[14px] text-[#57454F] leading-[1.45]">
                          {item.steps.map((step, sIdx) => (
                            <li key={sIdx}>{step}</li>
                          ))}
                        </ul>

                        <Link
                          to="/cursos"
                          className="inline-flex items-center gap-1 text-[12px] sm:text-[13px] font-extrabold text-[#6B0F62] hover:underline"
                        >
                          <span>Ver curso recomendado</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-[#FFFDFA] border border-[#DACECA] rounded-[16px] p-5 text-[13px] sm:text-[14px] text-[#57454F]">
              Nenhuma etapa de estudo adicional foi gerada para esta leitura.
            </div>
          )}

          <div className="pt-1">
            <Link to="/analise" className="nisia-btn-secondary w-full sm:w-auto">
              <span>Fazer nova análise</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <div className="w-full max-w-[1312px] mx-auto px-5 lg:px-0 pb-8 sm:pb-12">
        <section className="bg-[#9CC322] border border-[#1F1F1F] rounded-[18px] px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-[16px] sm:text-[18px] font-extrabold text-[#251823]">
              Use este resultado para adaptar seu currículo
            </h2>
            <p className="text-[12px] sm:text-[13px] text-[#251823]/85 leading-[1.4]">
              Destaque as experiências que combinam com a vaga, sem acrescentar habilidades que você não informou.
            </p>
          </div>

          <Link
            to="/curriculo/adaptar"
            state={{
              jobTitle: resolvedJobTitle,
              jobUrl: state?.jobUrl,
              jobDescription: state?.jobDescription,
              resumeText: state?.resumeText,
              matchedSkills,
              missingSkills,
            }}
            className="min-h-[44px] w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-1.5 bg-[#FFFDFA] text-[#251823] border border-[#1F1F1F] rounded-full px-5 text-[13px] font-bold hover:bg-[#FAF6F0] transition-colors"
          >
            <span>Adaptar para esta vaga</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
}