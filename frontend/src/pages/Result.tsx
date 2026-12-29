import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { pythonApi } from '../lib/pythonApi';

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

interface RoadmapStage {
  stage: string;
  focus: string;
}

interface AnalysisResult {
  match_score?: number;
  headline?: string;
  summary?: string;
  matched_skills?: MatchedSkill[];
  missing_skills?: MissingSkill[];
  study_plan?: StudyPlanItem[];
  level_roadmap?: RoadmapStage[];
}

export interface ResultState {
  analysis?: AnalysisResult;
  jobTitle?: string;
  jobSubtitle?: string;
  jobUrl?: string;
  jobDescription?: string;
  resumeText?: string;
}

interface CatalogCourseRef {
  title: string;
  slug: string;
  keywords: string[];
}

type RawSkillItem =
  | string
  | {
      skill?: string;
      name?: string;
      title?: string;
      evidence?: string;
      reason?: string;
      description?: string;
      priority?: string;
    };

// Mantenha este array sincronizado com os cursos reais da página Courses
const EXISTING_COURSES: CatalogCourseRef[] = [
  {
    title: 'Base Front-end (HTML, CSS, TS)',
    slug: 'base-frontend-web',
    keywords: [
      'html',
      'css',
      'react',
      'typescript',
      'javascript',
      'front-end',
      'frontend',
      'acessibilidade',
    ],
  },
  {
    title: 'SQL, Modelagem e RLS na prática',
    slug: 'sql-e-rls-pratico',
    keywords: ['sql', 'banco', 'postgres', 'rls', 'dados', 'tabelas', 'modelagem'],
  },
  {
    title: 'Atendimento com empatia e clareza',
    slug: 'atendimento-e-comunicacao',
    keywords: ['atendimento', 'comunicacao', 'comunicação', 'chamados', 'cliente', 'suporte'],
  },
];

function findMatchingCourse(skill: string, reason: string): CatalogCourseRef | null {
  const haystack = `${skill} ${reason}`.toLowerCase();
  return (
    EXISTING_COURSES.find((course) =>
      course.keywords.some((kw) => haystack.includes(kw)),
    ) ?? null
  );
}

function normalizeMatched(raw: unknown): MatchedSkill[] {
  if (!Array.isArray(raw)) return [];
  return (raw as RawSkillItem[])
    .map((item) => {
      if (typeof item === 'string') return { skill: item.trim(), evidence: '' };
      return {
        skill: (item.skill || item.name || item.title || '').trim(),
        evidence: (item.evidence || item.description || '').trim(),
      };
    })
    .filter((i) => Boolean(i.skill || i.evidence));
}

function normalizeMissing(raw: unknown): MissingSkill[] {
  if (!Array.isArray(raw)) return [];
  return (raw as RawSkillItem[])
    .map((item) => {
      if (typeof item === 'string') return { skill: item.trim(), reason: '' };
      return {
        skill: (item.skill || item.name || item.title || '').trim(),
        reason: (item.reason || item.description || item.evidence || '').trim(),
        priority: item.priority,
      };
    })
    .filter((i) => Boolean(i.skill || i.reason));
}

export function Result() {
  const location = useLocation();
  const state = (location.state as ResultState | null) ?? null;
  const analysis = state?.analysis;
  const analysisRecord = analysis as Record<string, unknown> | undefined;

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

  const matchedSkills = normalizeMatched(
    analysisRecord?.matched_skills ?? analysisRecord?.matches ?? analysisRecord?.strengths,
  );
  const missingSkills = normalizeMissing(
    analysisRecord?.missing_skills ?? analysisRecord?.gaps ?? analysisRecord?.improvements,
  );
  const studyPlan: StudyPlanItem[] = Array.isArray(analysis?.study_plan)
    ? analysis.study_plan
    : [];
  const levelRoadmap: RoadmapStage[] = Array.isArray(analysis?.level_roadmap)
    ? analysis.level_roadmap
    : [];

  const [openSteps, setOpenSteps] = useState<Record<number, boolean>>({ 0: true });
  const [explanations, setExplanations] = useState<Record<number, string>>({});
  const [loadingExplain, setLoadingExplain] = useState<Record<number, boolean>>({});

  function toggleStep(idx: number) {
    setOpenSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  }

  async function handleExplainGap(idx: number, item: MissingSkill) {
    if (explanations[idx]) {
      setExplanations((prev) => {
        const next = { ...prev };
        delete next[idx];
        return next;
      });
      return;
    }

    setLoadingExplain((prev) => ({ ...prev, [idx]: true }));
    try {
      const api = pythonApi as unknown as {
        explainGap?: (payload: {
          skill: string;
          reason: string;
          job_title?: string;
        }) => Promise<{ explanation?: string }>;
      };

      if (typeof api.explainGap === 'function') {
        const res = await api.explainGap({
          skill: item.skill,
          reason: item.reason,
          job_title: resolvedJobTitle,
        });
        if (res?.explanation?.trim()) {
          setExplanations((prev) => ({ ...prev, [idx]: res.explanation!.trim() }));
          return;
        }
      }

      setExplanations((prev) => ({
        ...prev,
        [idx]: `${item.skill} aparece como requisito sem evidência no seu currículo. Em resumo, vale entender o conceito básico em um exercício curto antes de colocar isso como experiência.`,
      }));
    } catch {
      setExplanations((prev) => ({
        ...prev,
        [idx]: `Não foi possível buscar a explicação agora. Revise o básico de "${item.skill}" e registre exemplos reais quando praticar.`,
      }));
    } finally {
      setLoadingExplain((prev) => ({ ...prev, [idx]: false }));
    }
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
            <span className="text-[44px] sm:text-[56px] font-extrabold leading-none tracking-[-0.04em]">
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
            <div className="bg-[#FFFDFA] border border-[#DACECA] rounded-[18px] overflow-hidden min-w-0">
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
                          {item.skill || 'Evidência encontrada'}
                        </p>
                        {item.evidence && (
                          <p className="text-[13px] text-[#57454F] leading-[1.4]">
                            “{item.evidence}”
                          </p>
                        )}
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

            <div className="bg-[#FFFDFA] border border-[#DACECA] rounded-[18px] overflow-hidden min-w-0">
              <div className="bg-[#FCEBD9] px-5 py-3.5 flex items-center gap-2 text-[#6D310D] border-b border-[#DACECA]/60">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <h3 className="text-[16px] sm:text-[18px] font-extrabold">
                  O que falta desenvolver
                </h3>
              </div>

              <div className="p-5 sm:p-6">
                {missingSkills.length > 0 ? (
                  <ul className="space-y-3.5">
                    {missingSkills.map((item, idx) => {
                      const matchedCourse = findMatchingCourse(item.skill, item.reason);
                      const explanation = explanations[idx];
                      const isExplaining = Boolean(loadingExplain[idx]);

                      return (
                        <li
                          key={`${item.skill}-${idx}`}
                          className="rounded-[14px] border border-[#DACECA] bg-[#FAF6F0] p-3.5 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-[14px] font-extrabold text-[#251823]">
                              {item.skill}
                            </p>
                            {item.priority && (
                              <span className="rounded-full px-2.5 py-0.5 text-[11px] font-bold bg-[#FCEBD9] text-[#6D310D]">
                                Prioridade: {item.priority}
                              </span>
                            )}
                          </div>

                          {item.reason && (
                            <p className="text-[13px] text-[#57454F] leading-[1.4]">
                              {item.reason}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            <button
                              type="button"
                              onClick={() => handleExplainGap(idx, item)}
                              disabled={isExplaining}
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#1F1F1F] bg-[#FFFDFA] px-3 py-1.5 text-[12px] font-bold text-[#6B0F62] hover:bg-[#F4E7F1] disabled:opacity-60"
                            >
                              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>
                                {isExplaining
                                  ? 'Explicando...'
                                  : explanation
                                    ? 'Esconder explicação'
                                    : 'Explicar com IA'}
                              </span>
                            </button>

                            {matchedCourse && (
                              <Link
                                to={`/cursos/${matchedCourse.slug}`}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF5D7] px-3 py-1.5 text-[12px] font-bold text-[#354707] hover:underline"
                              >
                                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Curso: {matchedCourse.title}</span>
                              </Link>
                            )}
                          </div>

                          {explanation && (
                            <p className="rounded-[12px] bg-[#F4E7F1] px-3 py-2.5 text-[12px] text-[#251823] leading-[1.45]">
                              {explanation}
                            </p>
                          )}
                        </li>
                      );
                    })}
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
                const steps = Array.isArray(item.steps) ? item.steps : [];
                const matchedCourse = findMatchingCourse(item.gap, steps.join(' '));

                return (
                  <div
                    key={`${item.gap}-${idx}`}
                    className="bg-[#FFFDFA] border border-[#DACECA] rounded-[16px] overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleStep(idx)}
                      className="w-full px-4 py-4 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-[#FAF6F0]/60 transition-colors"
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
                        {steps.length > 0 && (
                          <ul className="space-y-1.5 text-[13px] sm:text-[14px] text-[#57454F] leading-[1.45]">
                            {steps.map((step, sIdx) => (
                              <li key={sIdx}>{step}</li>
                            ))}
                          </ul>
                        )}

                        {matchedCourse ? (
                          <Link
                            to={`/cursos/${matchedCourse.slug}`}
                            className="inline-flex items-center gap-1 text-[12px] sm:text-[13px] font-extrabold text-[#6B0F62] hover:underline"
                          >
                            <span>Abrir curso: {matchedCourse.title}</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </Link>
                        ) : (
                          <Link
                            to="/cursos"
                            className="inline-flex items-center gap-1 text-[12px] sm:text-[13px] font-extrabold text-[#6B0F62] hover:underline"
                          >
                            <span>Ver catálogo de cursos</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </Link>
                        )}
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

          {levelRoadmap.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
              {levelRoadmap.map((stage, idx) => (
                <div
                  key={`${stage.stage}-${idx}`}
                  className="rounded-[14px] border border-[#DACECA] bg-[#FFFDFA] p-4 space-y-1"
                >
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B0F62]">
                    {stage.stage}
                  </span>
                  <p className="text-xs sm:text-sm text-[#251823] leading-relaxed">
                    {stage.focus}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="pt-1">
            <Link to="/analise" className="nisia-btn-secondary w-full sm:w-auto">
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Fazer nova análise</span>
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

export default Result;