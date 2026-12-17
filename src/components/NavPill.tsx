import { Link, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  { label: 'Análise', path: '/analise' },
  { label: 'Trilhas de aprendizagem', path: '/trilhas' },
  { label: 'Vagas de trabalho', path: '/vagas' },
  { label: 'Cursos', path: '/cursos' },
];

export function NavPill({ className = '' }: { className?: string }) {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Navegação principal"
      className={`flex items-center justify-between lg:justify-center gap-4 sm:gap-8 overflow-x-auto bg-[#F78AD0] border-[1.5px] border-[#1F1F1F] rounded-full px-5 sm:px-9 py-2.5 sm:py-3 max-w-full w-max ${className}`}
    >
      {NAV_ITEMS.map((item) => {
        const isActive = pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            className={`text-xs sm:text-sm font-bold px-2 py-0.5 whitespace-nowrap transition-colors ${
              isActive
                ? 'underline underline-offset-4 text-[#1F1F1F]'
                : 'text-[#1F1F1F]/90 hover:text-[#1F1F1F]'
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}