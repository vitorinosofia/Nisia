import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eraser,
  Eye,
  EyeOff,
  FileDown,
  Highlighter,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import type { Aula, SecaoTexto } from '../types/tracks';

interface LessonReaderProps {
  courseSlug: string;
  lesson: Aula;
  completed: boolean;
  onToggleComplete: () => void;
}

interface TextHighlight {
  id: string;
  sectionIndex: number;
  text: string;
  color: 'pink' | 'lime' | 'orange' | 'lilac';
}

const HIGHLIGHT_STYLES: Record<
  TextHighlight['color'],
  { label: string; swatch: string; markClass: string }
> = {
  pink: {
    label: 'Rosa',
    swatch: 'bg-[#F78AD0]',
    markClass: 'bg-[#F78AD0]/65 text-[#251823] px-1 py-0.5 rounded-[3px]',
  },
  lime: {
    label: 'Lima',
    swatch: 'bg-[#9CC322]',
    markClass: 'bg-[#9CC322]/55 text-[#251823] px-1 py-0.5 rounded-[3px]',
  },
  orange: {
    label: 'Laranja',
    swatch: 'bg-[#F47B20]',
    markClass: 'bg-[#F47B20]/45 text-[#251823] px-1 py-0.5 rounded-[3px]',
  },
  lilac: {
    label: 'Lilás',
    swatch: 'bg-[#F4E7F1]',
    markClass: 'bg-[#F4E7F1] text-[#6B0F62] font-semibold px-1 py-0.5 rounded-[3px]',
  },
};

function renderHighlightedParagraph(
  text: string,
  sectionIndex: number,
  highlights: TextHighlight[],
) {
  const sectionHighlights = highlights.filter((h) => h.sectionIndex === sectionIndex);
  if (sectionHighlights.length === 0) return text;

  let segments: Array<{ content: string; color?: TextHighlight['color'] }> = [
    { content: text },
  ];

  for (const hl of sectionHighlights) {
    if (!hl.text.trim()) continue;
    const nextSegments: typeof segments = [];

    for (const seg of segments) {
      if (seg.color) {
        nextSegments.push(seg);
        continue;
      }
      const parts = seg.content.split(hl.text);
      parts.forEach((part, idx) => {
        if (part) nextSegments.push({ content: part });
        if (idx < parts.length - 1) {
          nextSegments.push({ content: hl.text, color: hl.color });
        }
      });
    }
    segments = nextSegments;
  }

  return segments.map((seg, i) =>
    seg.color ? (
      <mark key={i} className={HIGHLIGHT_STYLES[seg.color].markClass}>
        {seg.content}
      </mark>
    ) : (
      <span key={i}>{seg.content}</span>
    ),
  );
}

function buildPreviewDoc(section: SecaoTexto, code: string) {
  const lang = section.preview?.language ?? 'html';
  const extraCss = section.preview?.css ?? '';

  const body =
    lang === 'css'
      ? `<div style="display:grid;gap:12px;">
           <div class="demo-box">Bloco de exemplo para testar CSS</div>
           <button type="button" class="demo-btn">Botão de teste</button>
         </div>`
      : code;

  const styles = lang === 'css' ? `${code}\n${extraCss}` : extraCss;

  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      * { box-sizing: border-box; }
      body {
        margin: 0;
        padding: 16px;
        font-family: "Plus Jakarta Sans", system-ui, sans-serif;
        background: #FFFDFA;
        color: #251823;
      }
      ${styles}
    </style>
  </head>
  <body>${body}</body>
</html>`;
}

function SectionCodeWithPreview({
  section,
  sectionIndex,
}: {
  section: SecaoTexto;
  sectionIndex: number;
}) {
  const initialCode = section.codigoExemplo ?? '';
  const previewConfig = section.preview;
  const canPreview =
    Boolean(previewConfig?.enabled) &&
    (previewConfig?.language === 'html' || previewConfig?.language === 'css');

  const [isOpen, setIsOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [draft, setDraft] = useState(initialCode);
  const [applied, setApplied] = useState(initialCode);

  useEffect(() => {
    setDraft(initialCode);
    setApplied(initialCode);
    setIsOpen(false);
    setExpanded(false);
  }, [initialCode, sectionIndex]);

  useEffect(() => {
    if (!expanded) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setExpanded(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [expanded]);

  const srcDoc = useMemo(
    () => buildPreviewDoc(section, applied),
    [section, applied],
  );

  return (
    <div className="w-full min-w-0 space-y-2.5">
      <pre className="w-full max-w-full overflow-x-auto bg-[#32112D] text-[#FAF6F0] border border-[#1F1F1F] rounded-[12px] p-3.5 text-xs sm:text-[13px] font-mono">
        <code data-language={section.codeLanguage}>{initialCode}</code>
      </pre>

      {canPreview && (
        <div className="no-print space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setIsOpen((prev) => !prev)}
              className="min-h-[36px] px-4 rounded-full text-xs font-extrabold bg-[#FFFDFA] text-[#6B0F62] border border-[#1F1F1F] inline-flex items-center gap-1.5 hover:bg-[#F4E7F1]"
            >
              {isOpen ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{isOpen ? 'Ocultar resultado' : 'Visualizar resultado'}</span>
            </button>

            {isOpen && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="min-h-[36px] px-3.5 rounded-full text-xs font-bold bg-[#FAF6F0] text-[#251823] border border-[#DACECA] inline-flex items-center gap-1.5 hover:border-[#1F1F1F]"
              >
                {expanded ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span>Reduzir</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Expandir</span>
                  </>
                )}
              </button>
            )}
          </div>

          {isOpen && (
            <div
              role={expanded ? 'dialog' : undefined}
              aria-modal={expanded ? true : undefined}
              className={
                expanded
                  ? 'fixed inset-3 sm:inset-6 z-50 bg-[#FAF6F0] border border-[#1F1F1F] rounded-[18px] p-4 flex flex-col gap-3'
                  : 'bg-[#FAF6F0] border border-[#1F1F1F] rounded-[16px] p-3.5 space-y-3'
              }
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B0F62]">
                  Preview · {(previewConfig?.language ?? 'html').toUpperCase()}
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  {previewConfig?.editable && (
                    <>
                      <button
                        type="button"
                        onClick={() => setApplied(draft)}
                        className="min-h-[34px] px-3 rounded-full text-xs font-extrabold bg-[#9CC322] text-[#251823] border border-[#1F1F1F] inline-flex items-center gap-1"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Executar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDraft(initialCode);
                          setApplied(initialCode);
                        }}
                        className="min-h-[34px] px-3 rounded-full text-xs font-bold bg-[#FFFDFA] text-[#251823] border border-[#DACECA] inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Resetar</span>
                      </button>
                    </>
                  )}

                  {expanded && (
                    <button
                      type="button"
                      onClick={() => setExpanded(false)}
                      className="min-h-[34px] px-3 rounded-full text-xs font-bold bg-[#6B0F62] text-[#FFFDFA]"
                    >
                      Fechar
                    </button>
                  )}
                </div>
              </div>

              <div
                className={`grid gap-3 min-w-0 ${
                  previewConfig?.editable ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
                } ${expanded ? 'flex-1 min-h-0' : ''}`}
              >
                {previewConfig?.editable && (
                  <textarea
                    aria-label={`Editar código da seção ${sectionIndex + 1}`}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    spellCheck={false}
                    className="w-full min-w-0 min-h-[180px] h-full bg-[#32112D] text-[#FAF6F0] border border-[#1F1F1F] rounded-[12px] p-3 font-mono text-xs leading-relaxed focus:outline-none focus:border-[#F78AD0]"
                  />
                )}

                <iframe
                  title={`Resultado da seção ${sectionIndex + 1}`}
                  sandbox=""
                  srcDoc={srcDoc}
                  style={{ minHeight: expanded ? '100%' : previewConfig?.height ?? 180 }}
                  className="w-full min-w-0 flex-1 bg-[#FFFDFA] border border-[#DACECA] rounded-[12px]"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function LessonReader({
  courseSlug,
  lesson,
  completed,
  onToggleComplete,
}: LessonReaderProps) {
  const storageKey = `nisia:highlights:${courseSlug}:${lesson.id}`;
  const articleRef = useRef<HTMLElement>(null);

  const [highlights, setHighlights] = useState<TextHighlight[]>([]);
  const [fontSizePx, setFontSizePx] = useState<16 | 18 | 20>(16);
  const [speaking, setSpeaking] = useState(false);
  const [selectionHint, setSelectionHint] = useState<string | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setHighlights(saved ? (JSON.parse(saved) as TextHighlight[]) : []);
    } catch {
      setHighlights([]);
    }
    setSelectionHint(null);
    setSelectedOption(null);
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }, [storageKey]);

  function persistHighlights(next: TextHighlight[]) {
    setHighlights(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignora erro de armazenamento
    }
  }

  function handleApplyHighlight(color: TextHighlight['color']) {
    const selection = window.getSelection();
    const selectedText = selection?.toString().trim() ?? '';

    if (!selectedText || selectedText.length < 2) {
      setSelectionHint('Selecione um trecho do texto abaixo antes de escolher a cor.');
      return;
    }

    const anchorNode: Node | null = selection?.anchorNode ?? null;
    const parentEl: Element | null =
      anchorNode instanceof Element ? anchorNode : anchorNode?.parentElement ?? null;
    const sectionEl: Element | null =
      parentEl?.closest('[data-section-index]') ?? null;
    const sectionIndex = Number(sectionEl?.getAttribute('data-section-index') ?? -1);

    if (!sectionEl || !articleRef.current?.contains(sectionEl) || sectionIndex < 0) {
      setSelectionHint('Selecione um trecho dentro do texto da aula.');
      return;
    }

    const next: TextHighlight[] = [
      ...highlights.filter(
        (h) => !(h.sectionIndex === sectionIndex && h.text === selectedText),
      ),
      { id: `${Date.now()}`, sectionIndex, text: selectedText, color },
    ];

    persistHighlights(next);
    selection?.removeAllRanges();
    setSelectionHint(null);
  }

  function handleToggleSpeech() {
    if (!('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const fullText = [
      lesson.titulo,
      lesson.resumo,
      ...lesson.secoes.map((s) => `${s.titulo}. ${s.texto}`),
    ].join('. ');

    const utterance = new SpeechSynthesisUtterance(fullText);
    utterance.lang = 'pt-BR';
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  return (
    <article
      ref={articleRef}
      className="lesson-print-area w-full min-w-0 overflow-x-hidden px-4 sm:px-6 lg:px-8 py-5 sm:py-7"
    >
      <div className="w-full max-w-[740px] mx-auto min-w-0 space-y-6">
        <header className="space-y-2 pb-4 border-b border-[#DACECA]">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-[#6B0F62]">
            Aula · {lesson.duracaoMin} min
          </p>
          <h1 className="text-[26px] sm:text-[34px] font-extrabold text-[#251823] leading-[1.15] tracking-[-0.02em] break-words">
            {lesson.titulo}
          </h1>
          <p className="text-[15px] sm:text-[16px] text-[#57454F] leading-[1.65] break-words">
            {lesson.resumo}
          </p>
        </header>

        <div className="no-print flex flex-wrap items-center justify-between gap-2.5 pb-4 border-b border-[#DACECA]/70">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleSpeech}
              className="min-h-[38px] px-3.5 rounded-full text-[12px] font-bold bg-[#FFFDFA] text-[#251823] border border-[#1F1F1F] inline-flex items-center gap-1.5 hover:bg-[#F4E7F1]"
            >
              {speaking ? (
                <>
                  <Square className="w-3.5 h-3.5 text-[#6B0F62]" />
                  <span>Parar áudio</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#6B0F62]" />
                  <span>Ouvir aula</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setFontSizePx((p) => (p === 16 ? 18 : p === 18 ? 20 : 16))}
              className="min-h-[38px] px-3 rounded-full text-[12px] font-bold bg-[#FFFDFA] text-[#251823] border border-[#DACECA] hover:border-[#1F1F1F]"
            >
              {fontSizePx}px
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-[#57454F]">
              <Highlighter className="w-3.5 h-3.5 text-[#6B0F62]" />
              <span>Grifar</span>
            </span>

            {(Object.keys(HIGHLIGHT_STYLES) as Array<TextHighlight['color']>).map((colorKey) => (
              <button
                key={colorKey}
                type="button"
                aria-label={`Grifar seleção em ${HIGHLIGHT_STYLES[colorKey].label}`}
                onClick={() => handleApplyHighlight(colorKey)}
                className={`w-6 h-6 rounded-full border border-[#1F1F1F] ${HIGHLIGHT_STYLES[colorKey].swatch} hover:scale-105 transition-transform`}
              />
            ))}

            {highlights.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  persistHighlights([]);
                  setSelectionHint(null);
                }}
                className="min-h-[34px] px-2.5 rounded-full text-[12px] font-bold text-[#57454F] hover:text-[#251823] inline-flex items-center gap-1"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>Limpar</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[38px] px-3.5 rounded-full text-[12px] font-extrabold bg-[#6B0F62] text-[#FFFDFA] border border-[#6B0F62] inline-flex items-center gap-1.5 hover:opacity-90"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Salvar em PDF</span>
            </button>
          </div>
        </div>

        {selectionHint && (
          <p className="no-print text-[13px] font-semibold text-[#6D310D] bg-[#FCEBD9] border border-[#6D310D]/25 rounded-[10px] px-3.5 py-2">
            {selectionHint}
          </p>
        )}

        <div className="space-y-6 min-w-0">
          {lesson.secoes.map((section, idx) => (
            <section
              key={`${lesson.id}-sec-${idx}`}
              data-section-index={idx}
              className="space-y-2.5 min-w-0"
            >
              <h2 className="text-[20px] sm:text-[23px] font-extrabold text-[#6B0F62] leading-[1.25] break-words">
                {section.titulo}
              </h2>

              <p
                style={{ fontSize: `${fontSizePx}px`, lineHeight: 1.8 }}
                className="text-[#251823] break-words"
              >
                {renderHighlightedParagraph(section.texto, idx, highlights)}
              </p>

              {section.codigoExemplo && (
                <SectionCodeWithPreview section={section} sectionIndex={idx} />
              )}
            </section>
          ))}
        </div>

        {lesson.checkpoint && lesson.checkpoint.length > 0 && (
          <div className="pt-5 border-t border-[#DACECA] space-y-2">
            <h3 className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-[#6B0F62]">
              Resumo para conferir
            </h3>
            <ul className="space-y-1.5 text-[15px] text-[#251823] leading-[1.6]">
              {lesson.checkpoint.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#6B0F62] font-extrabold">•</span>
                  <span className="break-words">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {lesson.perguntaProva && (
          <div className="no-print pt-5 border-t border-[#DACECA] space-y-3">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B0F62]">
              Check rápido · Alternativa
            </p>
            <p className="text-[15px] font-bold text-[#251823] leading-[1.6]">
              {lesson.perguntaProva.enunciado}
            </p>

            <div className="space-y-2">
              {lesson.perguntaProva.opcoes.map((opcao, idx) => {
                const selecionada = selectedOption === idx;
                const acertou = selecionada && idx === lesson.perguntaProva?.correta;
                const errou = selecionada && idx !== lesson.perguntaProva?.correta;

                return (
                  <button
                    key={idx}
                    type="button"
                    aria-pressed={selecionada}
                    onClick={() => setSelectedOption(idx)}
                    className={`w-full text-left px-4 py-3 rounded-[12px] border text-[14px] font-semibold transition-colors ${
                      acertou
                        ? 'bg-[#EFF5D7] text-[#354707] border-[#354707]'
                        : errou
                          ? 'bg-[#FCEBD9] text-[#6D310D] border-[#6D310D]'
                          : 'bg-[#FFFDFA] text-[#251823] border-[#DACECA] hover:border-[#6B0F62]'
                    }`}
                  >
                    {opcao}
                  </button>
                );
              })}
            </div>

            {selectedOption !== null && (
              <p className="text-[13px] text-[#57454F] bg-[#FAF6F0] border border-[#DACECA] rounded-[12px] px-3.5 py-2.5 leading-[1.6]">
                {lesson.perguntaProva.explicacao}
              </p>
            )}
          </div>
        )}

        <footer className="no-print pt-5 border-t border-[#DACECA] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <span className="text-[12px] text-[#57454F]">
            Grifos salvos automaticamente neste navegador.
          </span>

          <button
            type="button"
            onClick={onToggleComplete}
            className={`min-h-[44px] w-full sm:w-auto px-5 rounded-full text-[13px] font-extrabold border border-[#1F1F1F] inline-flex items-center justify-center gap-2 transition-colors ${
              completed
                ? 'bg-[#EFF5D7] text-[#354707]'
                : 'bg-[#9CC322] text-[#251823] hover:opacity-95'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{completed ? 'Aula concluída' : 'Marcar aula como concluída'}</span>
          </button>
        </footer>
      </div>
    </article>
  );
}

export default LessonReader;