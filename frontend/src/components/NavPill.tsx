import { Link, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  { label: 'Análise', path: '/analise' },
  {
    label: (
      <>
        <span className="sm:hidden">Trilhas</span>
        <span className="hidden sm:inline">Trilhas de aprendizagem</span>
      </>
    ),
    path: '/trilhas',
  },
  { label: 'Vagas de trabalho', path: '/vagas' },
  { label: 'Para empresas', path: '/empresas' },
];

export function NavPill({ className = '' }: { className?: string }) {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Navegação principal"
      className={`flex flex-nowrap items-center justify-between lg:justify-center gap-1 sm:gap-2 lg:gap-4 bg-[#F78AD0] border border-[#1F1F1F] rounded-full p-1 sm:px-3 lg:px-3.5 lg:py-2 w-full lg:w-auto max-w-full overflow-hidden ${className}`}
    >
      {NAV_ITEMS.map((item) => {
        const isActive =
          pathname === item.path || pathname.startsWith(`${item.path}/`);

        return (
          <Link
            key={item.path}
            to={item.path}
            aria-current={isActive ? 'page' : undefined}
            className={`text-[10px] min-[380px]:text-[11px] sm:text-xs lg:text-[15px] px-2 sm:px-3 lg:px-5 py-1 lg:py-1.5 rounded-full whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F1F1F] ${
              isActive
                ? 'bg-[#6B0F62] text-[#FFFDFA] font-extrabold'
                : 'text-[#1F1F1F] font-bold hover:bg-[#FAF6F0]/45'
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}