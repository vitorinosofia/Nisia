import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { baseFrontendWebCourse } from '../data/courses/base-frontend-web';
import { useTrackProgress } from '../hooks/useTrackProgress';
import { CourseSidebar } from '../components/CourseSidebar';
import { LessonMediaPanel } from '../components/LessonMediaPanel';
import { LessonReader } from '../components/LessonReader';
import { MiniTerminal } from '../components/MiniTerminal';

const TRILHAS_E_CURSOS = [baseFrontendWebCourse];

const COR_CAPA = {
  orange: 'bg-[#F47B20]',
  lime: 'bg-[#9CC322]',
  pink: 'bg-[#F78AD0]',
};

export function TrilhaDetalhe() {
  const { slug } = useParams<{ slug: string }>();
  const item = TRILHAS_E_CURSOS.find((t) => t.slug === slug) ?? TRILHAS_E_CURSOS[0];

  const aulasPlanas = useMemo(() => item.modulos.flatMap((m) => m.aulas), [item]);
  const [aulaAtivaId, setAulaAtivaId] = useState(aulasPlanas[0]?.id ?? '');
  const { concluidas, alternarAula } = useTrackProgress(item.slug);

  const aulaAtual = aulasPlanas.find((a) => a.id === aulaAtivaId) ?? aulasPlanas[0];
  const percentual = aulasPlanas.length
    ? Math.round((concluidas.length / aulasPlanas.length) * 100)
    : 0;

  if (!aulaAtual) {
    return null;
  }

  return (
    <div className="space-y-6 w-full min-w-0 overflow-x-hidden">
      <Link
        to="/trilhas"
        className="no-print inline-flex items-center gap-2 text-sm font-extrabold text-[#6B0F62]"
      >
        <ArrowLeft className="w-4 h-4" /> Voltar para trilhas
      </Link>

      <section className="no-print bg-[#FFFDFA] border border-[#1F1F1F] rounded-[18px] overflow-hidden">
        <div
          className={`${COR_CAPA[item.corCapa]} px-6 py-3 border-b border-[#1F1F1F] text-xs font-extrabold uppercase`}
        >
          {item.tipo} / {item.codigo} · {item.area} · {item.nivel}
        </div>
        <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-3xl font-extrabold text-[#251823] break-words">{item.titulo}</h1>
            <p className="text-sm text-[#57454F] mt-1 break-words">{item.objetivo}</p>
          </div>
          <div className="text-xs font-extrabold text-[#251823] shrink-0">
            Progresso: {concluidas.length}/{aulasPlanas.length} ({percentual}%)
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-6 items-start min-w-0">
        <div className="no-print min-w-0">
          <CourseSidebar
            modulos={item.modulos}
            aulaAtivaId={aulaAtual.id}
            concluidas={concluidas}
            onSelecionarAula={setAulaAtivaId}
          />
        </div>

        <div className="space-y-5 min-w-0">
          <div className="bg-[#FFFDFA] border border-[#DACECA] rounded-[18px] overflow-hidden min-w-0">
            <LessonReader
              courseSlug={item.slug}
              lesson={aulaAtual}
              completed={concluidas.includes(aulaAtual.id)}
              onToggleComplete={() => alternarAula(aulaAtual.id)}
            />

            <div className="no-print px-4 sm:px-6 lg:px-8 pb-6">
              <LessonMediaPanel aula={aulaAtual} />
            </div>
          </div>

          {aulaAtual.desafio && (
            <div className="no-print min-w-0">
              <MiniTerminal
                aulaId={aulaAtual.id}
                desafio={aulaAtual.desafio}
                onAprovado={() => alternarAula(aulaAtual.id, true)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}