import { useEffect, useState } from 'react';
import { CheckCircle2, ChevronDown, Circle, Clock } from 'lucide-react';
import type { Modulo } from '../types/tracks';

interface CourseSidebarProps {
  modulos: Modulo[];
  aulaAtivaId: string;
  concluidas: string[];
  onSelecionarAula: (aulaId: string) => void;
}

const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B0F62]';

export function CourseSidebar({
  modulos,
  aulaAtivaId,
  concluidas,
  onSelecionarAula,
}: CourseSidebarProps) {
  const [abertos, setAbertos] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    const moduloAtivo = modulos.find((m) => m.aulas.some((a) => a.id === aulaAtivaId));
    modulos.forEach((modulo, idx) => {
      initial[modulo.id] = modulo.id === moduloAtivo?.id || idx === 0;
    });
    return initial;
  });

  useEffect(() => {
    const moduloAtivo = modulos.find((m) => m.aulas.some((a) => a.id === aulaAtivaId));
    if (!moduloAtivo) return;
    setAbertos((prev) =>
      prev[moduloAtivo.id] ? prev : { ...prev, [moduloAtivo.id]: true },
    );
  }, [aulaAtivaId, modulos]);

  function toggleModulo(moduloId: string) {
    setAbertos((prev) => ({ ...prev, [moduloId]: !prev[moduloId] }));
  }

  return (
    <aside
      aria-label="Evolução do curso"
      className="bg-[#FFFDFA] border border-[#DACECA] rounded-[18px] p-4 space-y-3"
    >
      {modulos.map((modulo) => {
        const isOpen = Boolean(abertos[modulo.id]);
        const feitasNoModulo = modulo.aulas.filter((a) => concluidas.includes(a.id)).length;
        const panelId = `modulo-${modulo.id}`;

        return (
          <div
            key={modulo.id}
            className="border-b border-[#DACECA] last:border-b-0 pb-3 last:pb-0 space-y-1.5"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggleModulo(modulo.id)}
              className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-[10px] text-left hover:bg-[#FAF6F0] transition-colors ${FOCUS_RING}`}
            >
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#57454F] truncate">
                  {modulo.titulo}
                </p>
                <p className="text-[11px] font-semibold text-[#57454F]/80">
                  {feitasNoModulo}/{modulo.aulas.length} concluídas
                </p>
              </div>
              <ChevronDown
                className={`w-4 h-4 shrink-0 text-[#251823] transition-transform ${
                  isOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {isOpen && (
              <div id={panelId} className="space-y-1.5 pt-0.5">
                {modulo.aulas.map((aula) => {
                  const ativa = aula.id === aulaAtivaId;
                  const feita = concluidas.includes(aula.id);
                  return (
                    <button
                      key={aula.id}
                      type="button"
                      aria-current={ativa ? 'step' : undefined}
                      onClick={() => onSelecionarAula(aula.id)}
                      className={`w-full text-left rounded-[12px] p-3 border transition-colors flex items-start gap-2.5 ${FOCUS_RING} ${
                        ativa
                          ? 'bg-[#F4E7F1] border-[#6B0F62] text-[#251823]'
                          : 'bg-[#FFFDFA] border-transparent hover:bg-[#FAF6F0] text-[#251823]'
                      }`}
                    >
                      {feita ? (
                        <CheckCircle2
                          className="w-4 h-4 text-[#354707] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      ) : (
                        <Circle
                          className="w-4 h-4 text-[#57454F]/60 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold leading-snug">{aula.titulo}</p>
                        <span className="text-[11px] text-[#57454F] inline-flex items-center gap-1 mt-1">
                          <Clock className="w-3 h-3" aria-hidden="true" /> {aula.duracaoMin} min
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </aside>
  );
}