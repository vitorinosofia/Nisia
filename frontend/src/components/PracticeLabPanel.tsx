import { useMemo, useState } from 'react';
import { Brain, CheckCircle2, Mic, RotateCcw, Sparkles } from 'lucide-react';
import { getQuestionsByCategory } from '../data/practice';
import type { PracticeCategory, PracticeFeedback, PracticeQuestion } from '../types/practice-tests';

const CATEGORY_LABELS: Record<PracticeCategory, string> = {
  logic: 'Lógica mental',
  grammar: 'Concordância verbal',
  speaking: 'Prova de fala',
};

function localSpeakingFeedback(question: PracticeQuestion, answer: string): PracticeFeedback {
  const words = answer.trim() ? answer.trim().split(/\s+/).length : 0;
  const rubric = question.speakingRubric ?? ['Contexto', 'Ação', 'Resultado'];
  return {
    scoreSummary: words
      ? `Resposta registrada com ${words} palavras.`
      : 'Escreva ou grave sua resposta antes de pedir a avaliação.',
    strengths: words >= 35 ? ['Resposta com volume suficiente para sustentar o raciocínio.'] : ['Você iniciou o exercício.'],
    improvements: [
      words < 45 ? 'Amplie a resposta para cerca de 45 a 120 palavras.' : 'Revise repetições e mantenha uma ideia por frase.',
      'Feche a resposta com um resultado concreto ou aprendizado.',
    ],
    suggestedOutline: rubric.join(' -> '),
    source: 'local-rubric',
  };
}

export function PracticeLabPanel({ trackSlug }: { trackSlug?: string }) {
  const [category, setCategory] = useState<PracticeCategory>('logic');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [speakingDraft, setSpeakingDraft] = useState('');
  const [feedback, setFeedback] = useState<PracticeFeedback | null>(null);

  const questions = useMemo(() => {
    const items = getQuestionsByCategory(category);
    if (!trackSlug) return items;
    return [...items].sort((a, b) =>
      Number(b.trackSlug === trackSlug) - Number(a.trackSlug === trackSlug),
    );
  }, [category, trackSlug]);

  const question = questions[questionIndex] ?? questions[0];

  function changeCategory(nextCategory: PracticeCategory) {
    setCategory(nextCategory);
    setQuestionIndex(0);
    setSelectedOption(null);
    setSubmitted(false);
    setFeedback(null);
  }

  function nextQuestion() {
    setQuestionIndex((current) => (current + 1) % questions.length);
    setSelectedOption(null);
    setSubmitted(false);
    setFeedback(null);
  }

  function resetExercise() {
    setSelectedOption(null);
    setSubmitted(false);
    setSpeakingDraft('');
    setFeedback(null);
  }

  if (!question) {
    return (
      <section className="rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA] p-6">
        <p className="text-sm font-bold text-[#57454F]">Nenhum exercício disponível nesta categoria.</p>
      </section>
    );
  }

  const objectiveOptions = question.options ?? [];
  const isCorrect = selectedOption === question.answerIndex;

  return (
    <section className="overflow-hidden rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA]">
      <div className="bg-[#32112D] border-b border-[#1F1F1F] px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[#FFFDFA]">
          <Brain className="w-5 h-5 text-[#F78AD0]" aria-hidden="true" />
          <h2 className="text-lg font-extrabold">Laboratório de prática</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(CATEGORY_LABELS) as PracticeCategory[]).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              onClick={() => changeCategory(item)}
              className={`rounded-full border px-3 py-1.5 text-xs font-extrabold ${
                category === item
                  ? 'border-[#F78AD0] bg-[#F78AD0] text-[#251823]'
                  : 'border-[#FAF6F0]/40 bg-transparent text-[#FFFDFA]'
              }`}
            >
              {CATEGORY_LABELS[item]}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        <div className="space-y-2">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B0F62]">
            Exercício {questionIndex + 1}
          </p>
          <h3 className="text-xl font-extrabold text-[#251823]">{question.title}</h3>
          <p className="text-sm leading-relaxed text-[#57454F]">{question.prompt}</p>
        </div>

        {category === 'speaking' ? (
          <div className="space-y-3">
            <ul className="list-disc pl-5 space-y-1 text-sm text-[#57454F]">
              {(question.speakingRubric ?? ['Contexto', 'Ação', 'Resultado']).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <textarea
              rows={7}
              value={speakingDraft}
              onChange={(event) => setSpeakingDraft(event.target.value)}
              placeholder="Escreva sua resposta ou transcreva o que você falou..."
              className="nisia-input resize-y"
            />
            <button
              type="button"
              onClick={() => setFeedback(localSpeakingFeedback(question, speakingDraft))}
              className="nisia-btn-primary"
            >
              <Mic className="w-4 h-4" aria-hidden="true" />
              Avaliar resposta
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {objectiveOptions.map((option, index) => (
              <button
                key={option}
                type="button"
                aria-pressed={selectedOption === index}
                onClick={() => {
                  setSelectedOption(index);
                  setSubmitted(false);
                }}
                className={`w-full rounded-[12px] border px-4 py-3 text-left text-sm font-semibold ${
                  submitted && index === question.answerIndex
                    ? 'border-[#354707] bg-[#EFF5D7] text-[#354707]'
                    : submitted && selectedOption === index
                      ? 'border-[#8E213C] bg-[#FCE9EB] text-[#8E213C]'
                      : selectedOption === index
                        ? 'border-[#6B0F62] bg-[#F4E7F1] text-[#251823]'
                        : 'border-[#DACECA] bg-[#FFFDFA] text-[#251823]'
                }`}
              >
                {option}
              </button>
            ))}
            {submitted && (
              <div className="rounded-[12px] border border-[#DACECA] bg-[#FAF6F0] p-4 text-sm text-[#57454F]">
                <p className={`font-extrabold ${isCorrect ? 'text-[#354707]' : 'text-[#8E213C]'}`}>
                  {isCorrect ? 'Resposta correta.' : 'Resposta incorreta.'}
                </p>
                <p className="mt-1 leading-relaxed">{question.explanation}</p>
              </div>
            )}
          </div>
        )}

        {feedback && (
          <div className="rounded-[14px] border border-[#DACECA] bg-[#FAF6F0] p-4 space-y-2 text-sm text-[#57454F]">
            <p className="font-extrabold text-[#251823]">{feedback.scoreSummary}</p>
            {feedback.strengths.map((item) => (
              <p key={item} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#354707]" aria-hidden="true" />
                {item}
              </p>
            ))}
            {feedback.improvements.map((item) => (
              <p key={item} className="inline-flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#6B0F62]" aria-hidden="true" />
                {item}
              </p>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#DACECA]">
          <button type="button" onClick={resetExercise} className="nisia-btn-secondary">
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Limpar
          </button>
          {category !== 'speaking' ? (
            submitted ? (
              <button type="button" onClick={nextQuestion} className="nisia-btn-primary">
                Próximo exercício
              </button>
            ) : (
              <button
                type="button"
                disabled={selectedOption === null}
                onClick={() => setSubmitted(true)}
                className="nisia-btn-primary disabled:opacity-50"
              >
                Confirmar resposta
              </button>
            )
          ) : (
            <button type="button" onClick={nextQuestion} className="nisia-btn-primary">
              Próximo exercício
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
