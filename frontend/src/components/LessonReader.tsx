import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkPlus,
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
  onPrevLesson?: () => void;
  prevLessonTitle?: string;
  hasPrevLesson?: boolean;
  onNextLesson?: () => void;
  nextLessonTitle?: string;
  hasNextLesson?: boolean;
  onCompleteAndNext?: () => void;
}

interface TextHighlight {
  id: string;
  sectionIndex: number;
  text: string;
  color: 'pink' | 'lime' | 'orange' | 'lilac';
  wholeSection?: boolean;
}

const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B0F62]';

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

function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function buildLessonDepthSections(lesson: Aula): SecaoTexto[] {
  let emphasis =
    'Aprofunde o conceito identificando o problema que ele resolve, o fluxo de dados envolvido e o resultado que deve aparecer para a pessoa usuária.';
  let workflow =
    'Leia o conceito, execute o exemplo, modifique uma variável por vez e explique em voz alta o que mudou. Em seguida, refaça o exercício sem consultar o código inicial.';
  let pitfalls =
    'Evite decorar respostas isoladas: valide o comportamento em casos comuns, extremos e inválidos. Não avance enquanto não conseguir explicar a relação entre entrada, processamento e saída.';

  if (lesson.id.startsWith('fe-html')) {
    emphasis =
      'HTML ganha profundidade quando é pensado como estrutura e significado, não apenas como aparência. Antes de criar uma nova tag, identifique a relação entre o conteúdo, o título da região e a hierarquia da página.';
    workflow =
      'Comece pelo esqueleto semântico, adicione apenas os controles necessários e teste o foco pelo teclado. Depois valide nomes acessíveis, hierarquia de títulos e comportamento quando o CSS estiver ausente.';
    pitfalls =
      'Evite usar div ou span quando existe um elemento nativo adequado; não coloque ações em elementos sem semântica; não omita labels, alt e relações entre campos.';
  } else if (lesson.id.startsWith('fe-css')) {
    emphasis =
      'CSS fica mais previsível quando você separa layout, conteúdo e estado visual. Considere o fluxo normal do documento, o modelo de caixa, herança, cascata e responsividade antes de ajustar cada propriedade isoladamente.';
    workflow =
      'Comece pela estrutura HTML, defina o layout no container, valide os estados e só então ajuste espaçamento, tipografia e cores. Reduza primeiro para o menor tamanho de tela e teste a expansão.';
    pitfalls =
      'Evite dependência excessiva de valores fixos, !important, seletores muito específicos e regras que resolvem apenas uma tela. Prefira classes reutilizáveis e tokens visuais.';
  } else if (lesson.id.startsWith('fe-js')) {
    emphasis =
      'JavaScript deve ser entendido como um fluxo de dados: entrada, processamento, efeitos e saída. Observe o tipo dos valores, o momento em que cada função é executada e o estado que precisa ser atualizado.';
    workflow =
      'Desenvolva o comportamento em passos pequenos: defina o resultado esperado, implemente a entrada, trate casos vazios ou inválidos e registre a saída antes de ligar eventos à interface.';
    pitfalls =
      'Não confie apenas na interface para validar dados; evite efeitos colaterais escondidos; não misture lógica de apresentação com transformação de dados sem necessidade.';
  } else if (lesson.id.startsWith('fe-ts')) {
    emphasis =
      'TypeScript ajuda a documentar o formato dos dados antes da execução. Pense em tipos como contratos: eles devem representar estados reais da aplicação e impedir combinações impossíveis quando possível.';
    workflow =
      'Parta de um exemplo real de objeto ou resposta, defina o tipo mínimo necessário e use o compilador para revelar relações entre dados. Depois valide novamente os limites em runtime.';
    pitfalls =
      'Não use any para esconder erros; não confunda tipagem correta com validação feita; não adicione tipos vagos quando um literal, união ou interface específica comunicaria melhor.';
  } else if (lesson.id.startsWith('fe-lab')) {
    emphasis =
      'Um projeto exige decomposição. Separe responsabilidades, transforme requisitos em dados e estados claros e valide cada etapa antes de integrar o todo.';
    workflow =
      'Escreva os casos de uso, defina os dados de entrada e saída, implemente primeiro a menor função possível e use testes simples para aumentar a complexidade gradualmente.';
    pitfalls =
      'Não trate casos vazios como exceção invisível; não copie código sem compreender o fluxo; não finalize sem revisar erros de formato, acessibilidade e estados inesperados.';
  }

  return [
    {
      titulo: 'Conceito em profundidade',
      texto: `${lesson.resumo} ${emphasis}`,
    },
    {
      titulo: 'Roteiro para aprender e aplicar',
      texto: workflow,
    },
    {
      titulo: 'Boas práticas e erros frequentes',
      texto: pitfalls,
    },
  ];
}

function renderHighlightedParagraph(
  text: string,
  sectionIndex: number,
  highlights: TextHighlight[],
) {
  const sectionHighlights = highlights.filter((h) => h.sectionIndex === sectionIndex);
  if (sectionHighlights.length === 0) return text;

  if (sectionHighlights.some((h) => h.wholeSection)) {
    const lastWhole = [...sectionHighlights].reverse().find((h) => h.wholeSection);
    const color = lastWhole?.color ?? 'pink';
    return <mark className={HIGHLIGHT_STYLES[color].markClass}>{text}</mark>;
  }

  let segments: Array<{ content: string; color?: TextHighlight['color'] }> = [
    { content: text },
  ];

  const ordered = [...sectionHighlights].sort(
    (a, b) => normalizeWhitespace(b.text).length - normalizeWhitespace(a.text).length,
  );

  for (const hl of ordered) {
    const needle = normalizeWhitespace(hl.text);
    if (needle.length < 2) continue;

    const nextSegments: typeof segments = [];
    for (const seg of segments) {
      if (seg.color) {
        nextSegments.push(seg);
        continue;
      }

      const foundIdx = seg.content.indexOf(needle);
      if (foundIdx === -1) {
        nextSegments.push(seg);
        continue;
      }

      const before = seg.content.slice(0, foundIdx);
      const match = seg.content.slice(foundIdx, foundIdx + needle.length);
      const after = seg.content.slice(foundIdx + needle.length);

      if (before) nextSegments.push({ content: before });
      nextSegments.push({ content: match, color: hl.color });
      if (after) nextSegments.push({ content: after });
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
              className={`min-h-[36px] px-4 rounded-full text-xs font-extrabold bg-[#FFFDFA] text-[#6B0F62] border border-[#1F1F1F] inline-flex items-center gap-1.5 hover:bg-[#F4E7F1] ${FOCUS_RING}`}
            >
              {isOpen ? (
                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{isOpen ? 'Ocultar resultado' : 'Visualizar resultado'}</span>
            </button>

            {isOpen && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold bg-[#FAF6F0] text-[#251823] border border-[#DACECA] inline-flex items-center gap-1.5 hover:border-[#1F1F1F] ${FOCUS_RING}`}
              >
                {expanded ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reduzir</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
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
              aria-label={expanded ? `Preview expandido da seção ${sectionIndex + 1}` : undefined}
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
                        className={`min-h-[34px] px-3 rounded-full text-xs font-extrabold bg-[#9CC322] text-[#251823] border border-[#1F1F1F] inline-flex items-center gap-1 ${FOCUS_RING}`}
                      >
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Executar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDraft(initialCode);
                          setApplied(initialCode);
                        }}
                        className={`min-h-[34px] px-3 rounded-full text-xs font-bold bg-[#FFFDFA] text-[#251823] border border-[#DACECA] inline-flex items-center gap-1 ${FOCUS_RING}`}
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Resetar</span>
                      </button>
                    </>
                  )}

                  {expanded && (
                    <button
                      type="button"
                      onClick={() => setExpanded(false)}
                      className={`min-h-[34px] px-3 rounded-full text-xs font-bold bg-[#6B0F62] text-[#FFFDFA] ${FOCUS_RING}`}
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
                    className={`w-full min-w-0 min-h-[180px] h-full bg-[#32112D] text-[#FAF6F0] border border-[#1F1F1F] rounded-[12px] p-3 font-mono text-xs leading-relaxed focus:outline-none focus:border-[#F78AD0] ${FOCUS_RING}`}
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
  onPrevLesson,
  prevLessonTitle,
  hasPrevLesson = false,
  onNextLesson,
  nextLessonTitle,
  hasNextLesson = false,
  onCompleteAndNext,
}: LessonReaderProps) {
  const storageKey = `nisia:highlights:${courseSlug}:${lesson.id}`;
  const articleRef = useRef<HTMLElement>(null);
  const lessonSections = useMemo(
    () => [...lesson.secoes, ...buildLessonDepthSections(lesson)],
    [lesson],
  );

  const [highlights, setHighlights] = useState<TextHighlight[]>([]);
  const [activeColor, setActiveColor] = useState<TextHighlight['color']>('pink');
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

  function resolveSectionIndexFromNode(node: Node | null): number {
    if (!node || !articleRef.current) return -1;
    const element = node instanceof Element ? node : node.parentElement;
    const sectionEl = element?.closest('[data-section-index]') ?? null;
    if (!sectionEl || !articleRef.current.contains(sectionEl)) return -1;
    return Number(sectionEl.getAttribute('data-section-index') ?? -1);
  }

  function handleApplyHighlight(color: TextHighlight['color']) {
    setActiveColor(color);
    const selection = window.getSelection();
    const selectedText = normalizeWhitespace(selection?.toString() ?? '');

    if (selectedText.length < 2) {
      setSelectionHint(
        'Selecione um trecho do texto ou toque em "Marcar parágrafo" no bloco desejado.',
      );
      return;
    }

    const anchorIndex = resolveSectionIndexFromNode(selection?.anchorNode ?? null);
    const focusIndex = resolveSectionIndexFromNode(selection?.focusNode ?? null);
    const sectionIndex = anchorIndex >= 0 ? anchorIndex : focusIndex;

    if (sectionIndex < 0) {
      setSelectionHint('Selecione um trecho dentro do texto da aula.');
      return;
    }

    const next: TextHighlight[] = [
      ...highlights.filter(
        (h) => !(h.sectionIndex === sectionIndex && normalizeWhitespace(h.text) === selectedText),
      ),
      { id: `${Date.now()}`, sectionIndex, text: selectedText, color },
    ];

    persistHighlights(next);
    selection?.removeAllRanges();
    setSelectionHint(`Trecho grifado em ${HIGHLIGHT_STYLES[color].label}.`);
  }

  function handleToggleWholeSectionHighlight(sectionIndex: number, sectionText: string) {
    const existing = highlights.find(
      (h) => h.sectionIndex === sectionIndex && h.wholeSection,
    );

    if (existing) {
      persistHighlights(highlights.filter((h) => h.id !== existing.id));
      setSelectionHint('Marcação do parágrafo removida.');
      return;
    }

    const filtered = highlights.filter((h) => h.sectionIndex !== sectionIndex);
    persistHighlights([
      ...filtered,
      {
        id: `${Date.now()}`,
        sectionIndex,
        text: sectionText,
        color: activeColor,
        wholeSection: true,
      },
    ]);
    setSelectionHint(`Parágrafo marcado em ${HIGHLIGHT_STYLES[activeColor].label}.`);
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
      ...lessonSections.map((s) => `${s.titulo}. ${s.texto}`),
    ].join('. ');

    const utterance = new SpeechSynthesisUtterance(fullText);
    utterance.lang = 'pt-BR';
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  function handlePrintLesson() {
    const previousTitle = document.title;
    document.title = lesson.titulo;

    const restoreTitle = () => {
      document.title = previousTitle;
      window.removeEventListener('afterprint', restoreTitle);
    };

    window.addEventListener('afterprint', restoreTitle);
    window.print();

    window.setTimeout(() => {
      if (document.title === lesson.titulo) {
        restoreTitle();
      }
    }, 1000);
  }

  const canAdvance = Boolean(hasNextLesson && (onCompleteAndNext || onNextLesson));

  return (
    <article
      ref={articleRef}
      aria-labelledby="lesson-reader-title"
      className="lesson-print-area w-full min-w-0 overflow-x-hidden px-4 sm:px-6 lg:px-8 py-5 sm:py-7"
    >
      <div className="w-full max-w-[740px] mx-auto min-w-0 space-y-6">
        <header className="space-y-2 pb-4 border-b border-[#DACECA]">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-[#6B0F62]">
            Aula · {lesson.duracaoMin} min
          </p>
          <h1
            id="lesson-reader-title"
            className="text-[26px] sm:text-[34px] font-extrabold text-[#251823] leading-[1.15] tracking-[-0.02em] break-words"
          >
            {lesson.titulo}
          </h1>
          <p className="text-[15px] sm:text-[16px] text-[#57454F] leading-[1.65] break-words">
            {lesson.resumo}
          </p>
        </header>

        <div
          role="toolbar"
          aria-label="Ferramentas de leitura da aula"
          className="no-print flex flex-wrap items-center justify-between gap-2.5 pb-4 border-b border-[#DACECA]/70"
        >
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={speaking}
              onClick={handleToggleSpeech}
              className={`min-h-[38px] px-3.5 rounded-full text-[12px] font-bold bg-[#FFFDFA] text-[#251823] border border-[#1F1F1F] inline-flex items-center gap-1.5 hover:bg-[#F4E7F1] ${FOCUS_RING}`}
            >
              {speaking ? (
                <>
                  <Square className="w-3.5 h-3.5 text-[#6B0F62]" aria-hidden="true" />
                  <span>Parar áudio</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#6B0F62]" aria-hidden="true" />
                  <span>Ouvir aula</span>
                </>
              )}
            </button>

            <button
              type="button"
              aria-label={`Tamanho da fonte atual: ${fontSizePx} pixels. Clique para alternar`}
              onClick={() => setFontSizePx((p) => (p === 16 ? 18 : p === 18 ? 20 : 16))}
              className={`min-h-[38px] px-3 rounded-full text-[12px] font-bold bg-[#FFFDFA] text-[#251823] border border-[#DACECA] hover:border-[#1F1F1F] ${FOCUS_RING}`}
            >
              {fontSizePx}px
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-[#57454F]">
              <Highlighter className="w-3.5 h-3.5 text-[#6B0F62]" aria-hidden="true" />
              <span>Grifar</span>
            </span>

            {(Object.keys(HIGHLIGHT_STYLES) as Array<TextHighlight['color']>).map((colorKey) => {
              const isSelected = activeColor === colorKey;
              return (
                <button
                  key={colorKey}
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`Grifar seleção em ${HIGHLIGHT_STYLES[colorKey].label}`}
                  onClick={() => handleApplyHighlight(colorKey)}
                  className={`w-9 h-9 sm:w-7 sm:h-7 rounded-full border border-[#1F1F1F] ${HIGHLIGHT_STYLES[colorKey].swatch} hover:scale-105 transition-transform ${FOCUS_RING} ${
                    isSelected ? 'ring-2 ring-[#6B0F62] ring-offset-2 ring-offset-[#FFFDFA]' : ''
                  }`}
                />
              );
            })}

            {highlights.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  persistHighlights([]);
                  setSelectionHint('Todos os grifos foram removidos.');
                }}
                className={`min-h-[34px] px-2.5 rounded-full text-[12px] font-bold text-[#57454F] hover:text-[#251823] inline-flex items-center gap-1 ${FOCUS_RING}`}
              >
                <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Limpar</span>
              </button>
            )}

            <button
              type="button"
              onClick={handlePrintLesson}
              className={`min-h-[38px] px-3.5 rounded-full text-[12px] font-extrabold bg-[#6B0F62] text-[#FFFDFA] border border-[#6B0F62] inline-flex items-center gap-1.5 hover:opacity-90 ${FOCUS_RING}`}
            >
              <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Salvar em PDF</span>
            </button>
          </div>
        </div>

        {selectionHint && (
          <p
            role="status"
            aria-live="polite"
            className="no-print text-[13px] font-semibold text-[#6D310D] bg-[#FCEBD9] border border-[#6D310D]/25 rounded-[10px] px-3.5 py-2"
          >
            {selectionHint}
          </p>
        )}

        <div className="space-y-6 min-w-0">
          {lessonSections.map((section, idx) => {
            const isSectionMarked = highlights.some(
              (h) => h.sectionIndex === idx && h.wholeSection,
            );

            return (
              <section
                key={`${lesson.id}-sec-${idx}`}
                data-section-index={idx}
                className="space-y-2.5 min-w-0"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="text-[20px] sm:text-[23px] font-extrabold text-[#6B0F62] leading-[1.25] break-words flex-1 min-w-[200px]">
                    {section.titulo}
                  </h2>

                  <button
                    type="button"
                    aria-pressed={isSectionMarked}
                    onClick={() => handleToggleWholeSectionHighlight(idx, section.texto)}
                    className={`no-print min-h-[36px] px-3 rounded-full text-[11px] font-extrabold border inline-flex items-center gap-1 transition-colors ${FOCUS_RING} ${
                      isSectionMarked
                        ? 'bg-[#EFF5D7] text-[#354707] border-[#354707]'
                        : 'bg-[#FFFDFA] text-[#57454F] border-[#DACECA] hover:border-[#1F1F1F] hover:text-[#251823]'
                    }`}
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isSectionMarked ? 'Marcado' : 'Marcar parágrafo'}</span>
                  </button>
                </div>

                <p
                  style={{ fontSize: `${fontSizePx}px`, lineHeight: 1.8 }}
                  className="text-[#251823] break-words select-text"
                >
                  {renderHighlightedParagraph(section.texto, idx, highlights)}
                </p>

                {section.codigoExemplo && (
                  <SectionCodeWithPreview section={section} sectionIndex={idx} />
                )}
              </section>
            );
          })}
        </div>

        {lesson.checkpoint && lesson.checkpoint.length > 0 && (
          <div className="pt-5 border-t border-[#DACECA] space-y-2">
            <h3 className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-[#6B0F62]">
              Resumo para conferir
            </h3>
            <ul className="space-y-1.5 text-[15px] text-[#251823] leading-[1.6]">
              {lesson.checkpoint.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#6B0F62] font-extrabold" aria-hidden="true">
                    •
                  </span>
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
                    className={`w-full text-left px-4 py-3 rounded-[12px] border text-[14px] font-semibold transition-colors ${FOCUS_RING} ${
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
              <p
                role="status"
                aria-live="polite"
                className="text-[13px] text-[#57454F] bg-[#FAF6F0] border border-[#DACECA] rounded-[12px] px-3.5 py-2.5 leading-[1.6]"
              >
                {lesson.perguntaProva.explicacao}
              </p>
            )}
          </div>
        )}

        <footer className="no-print pt-6 border-t border-[#DACECA] space-y-4">
          {(hasPrevLesson && onPrevLesson) || canAdvance ? (
            <nav
              aria-label="Navegação entre lições"
              className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              {hasPrevLesson && onPrevLesson ? (
                <button
                  type="button"
                  onClick={onPrevLesson}
                  aria-label={
                    prevLessonTitle
                      ? `Voltar para a lição anterior: ${prevLessonTitle}`
                      : 'Voltar para a lição anterior'
                  }
                  className={`min-h-[44px] px-5 rounded-full text-[13px] font-bold bg-[#FFFDFA] text-[#251823] border border-[#1F1F1F] hover:bg-[#FAF6F0] inline-flex items-center justify-center gap-2 transition-colors ${FOCUS_RING}`}
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Lição anterior</span>
                </button>
              ) : (
                <span className="hidden sm:inline-block" aria-hidden="true" />
              )}

              {canAdvance && (
                <button
                  type="button"
                  onClick={() => {
                    if (onCompleteAndNext) {
                      onCompleteAndNext();
                      return;
                    }
                    if (!completed) {
                      onToggleComplete();
                    }
                    onNextLesson?.();
                  }}
                  aria-label={
                    nextLessonTitle
                      ? `Avançar para a próxima lição: ${nextLessonTitle}`
                      : 'Avançar para a próxima lição'
                  }
                  className={`min-h-[44px] px-6 rounded-full text-[13px] font-extrabold bg-[#6B0F62] text-[#FFFDFA] border border-[#1F1F1F] hover:opacity-95 inline-flex items-center justify-center gap-2 transition-opacity ${FOCUS_RING}`}
                >
                  <span>{completed ? 'Próxima lição' : 'Concluir e avançar'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </nav>
          ) : null}

          <div className="pt-3 border-t border-[#DACECA]/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <span className="text-[12px] text-[#57454F]">
              Grifos salvos automaticamente neste navegador.
            </span>

            <button
              type="button"
              aria-pressed={completed}
              onClick={onToggleComplete}
              className={`min-h-[42px] w-full sm:w-auto px-4 rounded-full text-[12px] font-extrabold border border-[#1F1F1F] inline-flex items-center justify-center gap-2 transition-colors ${FOCUS_RING} ${
                completed
                  ? 'bg-[#EFF5D7] text-[#354707]'
                  : 'bg-[#9CC322] text-[#251823] hover:opacity-95'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>{completed ? 'Aula concluída' : 'Marcar aula como concluída'}</span>
            </button>
          </div>
        </footer>
      </div>
    </article>
  );
}

export default LessonReader;