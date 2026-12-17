import type { ReactNode } from 'react';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  badgeText?: string;
  badgeColor?: 'lime' | 'orange' | 'pink';
  badgeIcon?: ReactNode;
}

const BADGE_BG = {
  lime: 'bg-[#9CC322]',
  orange: 'bg-[#F47B20]',
  pink: 'bg-[#F78AD0]',
};

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  badgeText,
  badgeColor = 'lime',
  badgeIcon,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-10">
      <div>
        <p className="text-[11px] sm:text-xs font-bold tracking-widest uppercase text-[#1F1F1F]/70">
          {eyebrow}
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-[#6B0F62] mt-1 leading-tight">
          {title}
        </h1>
        <p className="text-sm sm:text-base text-[#1F1F1F]/80 mt-2 max-w-2xl">
          {subtitle}
        </p>
      </div>

      {badgeText && (
        <div
          className={`${BADGE_BG[badgeColor]} border-[1.5px] border-[#1F1F1F] rounded-xl px-3.5 sm:px-4 py-2 text-xs font-extrabold uppercase tracking-wide inline-flex items-center gap-2 self-start`}
        >
          {badgeIcon}
          <span>{badgeText}</span>
        </div>
      )}
    </div>
  );
}