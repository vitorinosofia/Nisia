import type { ReactNode } from 'react';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  badgeText?: string;
  badgeColor?: 'lime' | 'orange' | 'pink';
  badgeIcon?: ReactNode;
  variant?: 'catalog' | 'journey';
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
  variant = 'catalog',
}: PageHeaderProps) {
  const titleSize =
    variant === 'catalog'
      ? 'text-[40px] lg:text-[64px] tracking-[-0.03em] lg:tracking-[-0.05em]'
      : 'text-[36px] lg:text-[58px] tracking-[-0.03em] lg:tracking-[-0.05em]';

  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-10">
      <div>
        <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.09em] text-[#57454F]">
          {eyebrow}
        </p>
        <h1 className={`${titleSize} font-extrabold leading-[1.08] text-[#251823] mt-1.5`}>
          {title}
        </h1>
        <p className="text-sm sm:text-[16px] leading-[1.42] text-[#57454F] mt-3 max-w-2xl">
          {subtitle}
        </p>
      </div>

      {badgeText && (
        <div
          className={`${BADGE_BG[badgeColor]} text-[#251823] border border-[#1F1F1F] rounded-[14px] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wide inline-flex items-center gap-2 self-start shrink-0`}
        >
          {badgeIcon}
          <span>{badgeText}</span>
        </div>
      )}
    </div>
  );
}