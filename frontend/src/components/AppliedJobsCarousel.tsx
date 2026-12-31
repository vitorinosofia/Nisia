import { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  Clock,
} from 'lucide-react';

export interface AppliedJobCarouselItem {
  id: string;
  job_id: string;
  title: string;
  company_name: string;
  status: string;
  updated_at?: string | null;
}

const CARD_ACCENTS = ['bg-[#F47B20]', 'bg-[#9CC322]', 'bg-[#F78AD0]'];

function formatShortDate(iso?: string | null): string {
  if (!iso) return 'Recente';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return 'Recente';
  return parsed.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

export function AppliedJobsCarousel({ items }: { items: AppliedJobCarouselItem[] }) {
  const trackRef = useRef<HTMLDivElement | null>(null);

  if (items.length === 0) return null;

  function scrollTrack(direction: 'prev' | 'next') {
    const el = trackRef.current;
    if (!el) return;
    const delta = direction === 'next' ? 400 : -400;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  }

  return (
    <section
      aria-label="Vagas que você se candidatou"
      className="rounded-[24px] border border-[#1F1F1F] bg-[#FFFDFA] p-6 sm:p-7 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-[12px] bg-[#F4E7F1] border border-[#1F1F1F] inline-flex items-center justify-center text-[#6B0F62]">
            <BriefcaseBusiness className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-[18px] font-extrabold text-[#251823]">
              Suas candidaturas ({items.length})
            </h2>
            <p className="text-xs sm:text-sm text-[#57454F]">
              Acompanhe a etapa atual das vagas em que você já se inscreveu.
            </p>
          </div>
        </div>

        <Link
          to="/minhas-candidaturas"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#1F1F1F] bg-[#6B0F62] px-5 py-2.5 text-xs font-extrabold text-[#FFFDFA] hover:opacity-95"
        >
          <span>Ver todas</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div
        ref={trackRef}
        className="flex gap-5 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth"
      >
        {items.map((item, idx) => {
          const accent = CARD_ACCENTS[idx % CARD_ACCENTS.length];
          const isRejected = item.status === 'Recusada';

          return (
            <article
              key={item.id}
              className="snap-start min-w-[330px] sm:min-w-[380px] max-w-[400px] min-h-[210px] shrink-0 overflow-hidden rounded-[20px] border border-[#1F1F1F] bg-[#FAF6F0] flex flex-col justify-between"
            >
              <div>
                <div
                  className={`${accent} border-b border-[#1F1F1F] px-5 py-3.5 flex items-center justify-between gap-2`}
                >
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1F1F1F]">
                    Inscrita / {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`rounded-full border border-[#1F1F1F] px-3 py-0.5 text-[11px] font-extrabold ${
                      isRejected
                        ? 'bg-[#FCE9EB] text-[#8E213C]'
                        : 'bg-[#FFFDFA] text-[#251823]'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="p-5 space-y-2">
                  <h3 className="text-[19px] font-extrabold text-[#251823] leading-snug line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-sm font-semibold text-[#57454F] truncate">
                    {item.company_name}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 flex items-center justify-between gap-3 border-t border-[#DACECA]/70">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#57454F]">
                  <Clock className="w-3.5 h-3.5 text-[#6B0F62]" aria-hidden="true" />
                  {formatShortDate(item.updated_at)}
                </span>
                <Link
                  to={`/vagas/detalhes/${item.job_id}`}
                  className="inline-flex items-center gap-1 rounded-full border border-[#1F1F1F] bg-[#FFFDFA] px-3.5 py-1.5 text-xs font-extrabold text-[#6B0F62] hover:bg-[#F4E7F1]"
                >
                  <span>Acompanhar</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-3 pt-1">
        <button
          type="button"
          aria-label="Rolar candidaturas para a esquerda"
          onClick={() => scrollTrack('prev')}
          className="w-10 h-10 rounded-full border border-[#1F1F1F] bg-[#FAF6F0] text-[#251823] inline-flex items-center justify-center hover:bg-[#F4E7F1]"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Rolar candidaturas para a direita"
          onClick={() => scrollTrack('next')}
          className="w-10 h-10 rounded-full border border-[#1F1F1F] bg-[#FAF6F0] text-[#251823] inline-flex items-center justify-center hover:bg-[#F4E7F1]"
        >
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}