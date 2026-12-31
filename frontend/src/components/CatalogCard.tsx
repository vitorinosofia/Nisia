import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

interface CatalogCardProps {
  index: number;
  tagLabel: string;
  category: string;
  meta: string;
  title: string;
  description: string;
  icon: ReactNode;
  actionLabel: string;
  to?: string;
  href?: string;
  onAction?: () => void;
}

const COVER_COLORS = ['bg-[#F47B20]', 'bg-[#9CC322]', 'bg-[#F78AD0]'];

export function CatalogCard({
  index,
  tagLabel,
  category,
  meta,
  title,
  description,
  icon,
  actionLabel,
  to,
  href,
  onAction,
}: CatalogCardProps) {
  const coverColor = COVER_COLORS[index % COVER_COLORS.length];

  return (
    <article className="nisia-editorial-card overflow-hidden flex flex-col justify-between">
      <div>
        {/* Capa colorida (~86px de altura) */}
        <div
          className={`${coverColor} min-h-[86px] px-5 py-4 flex items-center justify-between border-b border-[#1F1F1F]`}
        >
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-[#251823]">
              {tagLabel} / {String(index + 1).padStart(2, '0')}
            </p>
            <p className="text-xs font-bold text-[#251823] mt-0.5">{category}</p>
          </div>
          <div className="w-9 h-9 bg-[#FFFDFA] border border-[#1F1F1F] rounded-full flex items-center justify-center text-[#251823] shrink-0">
            {icon}
          </div>
        </div>

        {/* Corpo */}
        <div className="p-5">
          <p className="text-xs font-semibold text-[#57454F]">{meta}</p>
          <h3 className="text-[21px] font-extrabold text-[#251823] mt-1.5 leading-snug">
            {title}
          </h3>
          <p className="text-sm leading-[1.42] text-[#57454F] mt-2 line-clamp-3">
            {description}
          </p>
        </div>
      </div>

      {/* Ação */}
      <div className="px-5 pb-5">
        {onAction ? (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center gap-1 text-[13px] font-extrabold text-[#6B0F62] hover:underline"
          >
            <span>{actionLabel}</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        ) : to ? (
          <Link
            to={to}
            className="inline-flex items-center gap-1 text-[13px] font-extrabold text-[#6B0F62] hover:underline"
          >
            <span>{actionLabel}</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        ) : (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[13px] font-extrabold text-[#6B0F62] hover:underline"
          >
            <span>{actionLabel}</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}