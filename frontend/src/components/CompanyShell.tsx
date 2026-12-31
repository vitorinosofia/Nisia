import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  LayoutGrid,
  Users,
  X,
} from 'lucide-react';

export const COMPANY_FOCUS_PLUM =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B0F62]';

export type CompanySection = 'dashboard' | 'talents' | 'jobs' | 'profile';

interface CompanyShellProps {
  title: string;
  active: CompanySection;
  children: ReactNode;
}

const NAV_ITEMS: Array<{
  key: Exclude<CompanySection, 'profile'>;
  label: string;
  to: string;
  icon: typeof LayoutGrid;
}> = [
  {
    key: 'dashboard',
    label: 'Visão geral',
    to: '/empresas/dashboard',
    icon: LayoutGrid,
  },
  {
    key: 'talents',
    label: 'Encontrar talentos',
    to: '/empresas/talentos',
    icon: Users,
  },
  {
    key: 'jobs',
    label: 'Minhas vagas',
    to: '/empresas/vagas',
    icon: BriefcaseBusiness,
  },
];

export function CompanyShell({ title, active, children }: CompanyShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentItem =
    NAV_ITEMS.find((item) => item.key === active) ?? NAV_ITEMS[0];
  const CurrentIcon = currentItem.icon;

  return (
    <div className="w-screen relative left-1/2 -ml-[50vw] min-h-[calc(100vh-73px)] flex flex-col lg:flex-row">
      {/* Navegação mobile compacta e expansível (mesmos rótulos do desktop) */}
      <div className="lg:hidden border-b border-[#1F1F1F] bg-[#FFFDFA]">
        <div className="px-4 py-3 flex items-center justify-between gap-3">
          <Link
            to="/empresas/perfil"
            onClick={() => setMobileMenuOpen(false)}
            className={`flex items-center gap-2.5 min-w-0 rounded-[12px] p-1 -m-1 hover:bg-[#FAF6F0] transition-colors ${COMPANY_FOCUS_PLUM}`}
          >
            <div className="w-9 h-9 rounded-[10px] bg-[#F78AD0] border border-[#1F1F1F] flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4 text-[#1F1F1F]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[#251823] truncate">
                Lumina Tech
              </p>
              <p className="text-[11px] font-semibold text-[#57454F] truncate">
                Conta empresarial
              </p>
            </div>
          </Link>

          <button
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="company-mobile-menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className={`min-h-[40px] rounded-full border border-[#1F1F1F] bg-[#FAF6F0] px-3.5 py-1.5 text-xs font-extrabold text-[#251823] inline-flex items-center gap-1.5 shrink-0 hover:bg-[#F4E7F1] transition-colors ${COMPANY_FOCUS_PLUM}`}
          >
            <CurrentIcon className="w-3.5 h-3.5 text-[#6B0F62]" aria-hidden="true" />
            <span>{active === 'profile' ? 'Perfil da empresa' : currentItem.label}</span>
            {mobileMenuOpen ? (
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <div
            id="company-mobile-menu"
            className="px-4 pb-4 pt-2 border-t border-[#DACECA] space-y-2 bg-[#FFFDFA]"
          >
            <nav aria-label="Menu da empresa" className="space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = active === item.key;

                return (
                  <Link
                    key={item.key}
                    to={item.to}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`min-h-[44px] flex items-center gap-3 rounded-[14px] px-4 py-2.5 text-sm font-extrabold border transition-colors ${COMPANY_FOCUS_PLUM} ${
                      isActive
                        ? 'bg-[#6B0F62] text-[#FFFDFA] border-[#1F1F1F]'
                        : 'bg-[#FAF6F0] text-[#251823] border-[#DACECA] hover:bg-[#F78AD0]/30'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <Link
              to="/empresas/vagas/nova"
              onClick={() => setMobileMenuOpen(false)}
              className={`mt-2 min-h-[44px] w-full bg-[#6B0F62] text-[#FFFDFA] border border-[#1F1F1F] rounded-full py-2.5 px-4 text-sm font-extrabold inline-flex items-center justify-center gap-1.5 hover:opacity-95 transition-opacity ${COMPANY_FOCUS_PLUM}`}
            >
              <span>Publicar vaga</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>

      {/* Sidebar desktop (lg+) */}
      <aside className="hidden lg:flex lg:w-[270px] shrink-0 border-r border-[#1F1F1F] bg-[#FFFDFA] p-6 flex-col">
        <Link
          to="/empresas/perfil"
          aria-current={active === 'profile' ? 'page' : undefined}
          className={`flex items-center gap-3 pb-6 border-b border-[#DACECA] rounded-[12px] p-1 -m-1 mb-5 hover:bg-[#FAF6F0] transition-colors ${COMPANY_FOCUS_PLUM}`}
        >
          <div className="w-11 h-11 rounded-[12px] bg-[#F78AD0] border border-[#1F1F1F] flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5 text-[#1F1F1F]" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-[#251823] truncate">Lumina Tech</p>
            <p className="text-xs font-semibold text-[#57454F]">Conta empresarial</p>
          </div>
        </Link>

        <nav aria-label="Menu da empresa" className="space-y-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.key;

            return (
              <Link
                key={item.key}
                to={item.to}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[44px] flex items-center gap-3 rounded-[14px] px-4 py-3 text-sm font-extrabold border transition-colors ${COMPANY_FOCUS_PLUM} ${
                  isActive
                    ? 'bg-[#6B0F62] text-[#FFFDFA] border-[#1F1F1F]'
                    : 'bg-[#FFFDFA] text-[#251823] border-transparent hover:bg-[#F78AD0]/35 hover:border-[#1F1F1F]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <Link
          to="/empresas/vagas/nova"
          className={`mt-6 min-h-[44px] w-full bg-[#6B0F62] text-[#FFFDFA] border border-[#1F1F1F] rounded-full py-3 px-4 text-sm font-extrabold inline-flex items-center justify-center gap-1.5 hover:opacity-95 transition-opacity ${COMPANY_FOCUS_PLUM}`}
        >
          <span>Publicar vaga</span>
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </aside>

      {/* Conteúdo principal */}
      <div className="flex-1 min-w-0 px-4 sm:px-8 lg:px-10 py-6 sm:py-8">
        <h1 className="text-[28px] sm:text-[34px] font-extrabold tracking-[-0.03em] text-[#6B0F62] mb-6">
          {title}
        </h1>
        {children}
      </div>
    </div>
  );
}