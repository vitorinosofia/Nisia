import { CheckCircle2, Circle, Clock } from 'lucide-react';
import type { Modulo } from '../types/tracks';

interface CourseSidebarProps {
  modulos: Modulo[];
  aulaAtivaId: string;
  concluidas: string[];
  onSelecionarAula: (aulaId: string) => void;
}

export function CourseSidebar({
  modulos,
  aulaAtivaId,
  concluidas,
  onSelecionarAula,
}: CourseSidebarProps) {
  return (
    <aside
      aria-label="Evolução do curso"
      className="bg-[#FFFDFA] border border-[#DACECA] rounded-[18px] p-4 space-y-4"
    >
      {modulos.map((modulo) => (
        <div key={modulo.id} className="space-y-1.5">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#57454F] px-2">
            {modulo.titulo}
          </p>
          {modulo.aulas.map((aula) => {
            const ativa = aula.id === aulaAtivaId;
            const feita = concluidas.includes(aula.id);
            return (
              <button
                key={aula.id}
                type="button"
                aria-current={ativa ? 'step' : undefined}
                onClick={() => onSelecionarAula(aula.id)}
                className={`w-full text-left rounded-[12px] p-3 border transition-colors flex items-start gap-2.5 ${
                  ativa
                    ? 'bg-[#F4E7F1] border-[#6B0F62] text-[#251823]'
                    : 'bg-[#FFFDFA] border-transparent hover:bg-[#FAF6F0] text-[#251823]'
                }`}
              >
                {feita ? (
                  <CheckCircle2 className="w-4 h-4 text-[#354707] shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-4 h-4 text-[#57454F]/60 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <p className="text-xs font-extrabold leading-snug">{aula.titulo}</p>
                  <span className="text-[11px] text-[#57454F] inline-flex items-center gap-1 mt-1">
                    <Clock className="w-3 h-3" /> {aula.duracaoMin} min
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      ))}
    </aside>
  );
}