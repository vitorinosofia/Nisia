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
  href?: string;
  to?: string;
}

const TOP_COLORS = ['bg-[#F47B20]', 'bg-[#9CC322]', 'bg-[#F78AD0]'];

export function CatalogCard({
  index,
  tagLabel,
  category,
  meta,
  title,
  description,
  icon,
  actionLabel,
  href,
  to,
}: CatalogCardProps) {
  const headerBg = TOP_COLORS[index % TOP_COLORS.length];

  return (
    <article className="nisia-card overflow-hidden flex flex-col justify-between">
      <div>
        <div className={`${headerBg} px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between border-b-[1.5px] border-[#1F1F1F]`}>
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider">
              {tagLabel} / {String(index + 1).padStart(2, '0')}
            </p>
            <p className="text-xs font-semibold mt-0.5">{category}</p>
          </div>
          <div className="w-9 h-9 bg-white border-[1.5px] border-[#1F1F1F] rounded-full flex items-center justify-center shrink-0">
            {icon}
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-xs text-[#1F1F1F]/65 font-medium">{meta}</p>
          <h3 className="text-base sm:text-lg font-extrabold mt-1 leading-snug">{title}</h3>
          <p className="text-xs text-[#1F1F1F]/80 mt-2 line-clamp-3">{description}</p>
        </div>
      </div>

      <div className="px-4 sm:px-5 pb-4 sm:pb-5">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm font-bold text-[#6B0F62] hover:underline"
          >
            <span>{actionLabel}</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" />
          </a>
        ) : (
          <Link
            to={to || '/analise'}
            className="inline-flex items-center gap-1 text-sm font-bold text-[#6B0F62] hover:underline"
          >
            <span>{actionLabel}</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" />
          </Link>
        )}
      </div>
    </article>
  );
}