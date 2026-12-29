import { Link, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  { label: 'Análise', path: '/analise' },
  { label: 'Trilhas de aprendizagem', path: '/trilhas' },
  { label: 'Vagas de trabalho', path: '/vagas' },
  { label: 'Para empresas', path: '/empresas' },
];

export function NavPill({ className = '' }: { className?: string }) {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Navegação principal"
      className={`flex flex-nowrap items-center justify-between lg:justify-center lg:gap-8 bg-[#F78AD0] border border-[#1F1F1F] rounded-full px-1.5 sm:px-5 lg:px-9 py-1.5 lg:py-2.5 w-full lg:w-fit ${className}`}
    >
      {NAV_ITEMS.map((item) => {
        const isActive = pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            aria-current={isActive ? 'page' : undefined}
            className={`text-[9.5px] min-[380px]:text-[10.5px] sm:text-xs lg:text-[15px] px-1.5 sm:px-2 py-1 rounded-full whitespace-nowrap transition-colors ${
              isActive
                ? 'bg-[#32112D] text-[#FFFDFA] font-extrabold lg:bg-transparent lg:text-[#1F1F1F] lg:underline lg:underline-offset-4'
                : 'text-[#1F1F1F] font-bold hover:text-[#32112D]'
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}