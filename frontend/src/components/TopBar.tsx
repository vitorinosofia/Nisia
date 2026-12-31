import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, LogOut } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface TopBarProps {
  variant?: 'home' | 'default';
  centerSlot?: ReactNode;
}

const AUTH_PILL_CLASSES =
  'bg-[#9CC322] text-[#6B0F62] border-[1.5px] border-[#1F1F1F] rounded-full px-4 py-2 text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:opacity-95 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#251823]';

const LOGOUT_PILL_CLASSES =
  'bg-[#FAF6F0] text-[#251823] border-[1.5px] border-[#1F1F1F] rounded-full px-4 py-2 text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:bg-[#F4E7F1] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B0F62]';

export function TopBar({ variant = 'default', centerSlot }: TopBarProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const isCompanyArea =
    pathname === '/empresas/dashboard' ||
    pathname.startsWith('/empresas/talentos') ||
    pathname.startsWith('/empresas/vagas');

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (active) setIsLoggedIn(Boolean(data.session));
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setIsLoggedIn(Boolean(session));
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function handleCompanySignOut() {
    await supabase.auth.signOut();
    navigate('/empresas', { replace: true });
  }

  const authHref = isLoggedIn ? '/perfil' : '/entrar';
  const authLabel = isLoggedIn ? 'Perfil' : 'Entrar / Criar conta';

  if (variant === 'home') {
    return (
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-16 pt-3 pb-1.5 flex items-center justify-between gap-2 lg:grid lg:grid-cols-3">
        {/* Espaçador apenas no desktop para centralizar a marca */}
        <div className="hidden lg:block" aria-hidden="true" />

        <Link
          to="/"
          className="lg:justify-self-center text-[22px] sm:text-[26px] lg:text-[32px] font-extrabold leading-[1.25] tracking-[-0.07em] text-[#6B0F62] flex items-center gap-1 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#251823]"
        >
          <span aria-hidden="true">✳</span>
          <span>nísia</span>
        </Link>

        <Link
          to={authHref}
          aria-label={isLoggedIn ? 'Abrir meu perfil' : 'Entrar ou criar conta'}
          className={`lg:justify-self-end !px-2.5 sm:!px-4 !py-1.5 sm:!py-2 !text-[11px] sm:!text-xs ${AUTH_PILL_CLASSES}`}
        >
          <span className="sm:hidden">{isLoggedIn ? 'Perfil' : 'Entrar'}</span>
          <span className="hidden sm:inline">{authLabel}</span>
          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full flex items-center justify-between gap-4">
      <Link
        to={isCompanyArea ? '/empresas/dashboard' : '/'}
        className="text-[24px] lg:text-[32px] font-extrabold leading-[1.25] tracking-[-0.07em] text-[#6B0F62] flex items-center gap-1.5 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#251823]"
      >
        <span aria-hidden="true">✳</span>
        <span>nísia</span>
      </Link>

      {!isCompanyArea && (
        <div className="hidden lg:flex justify-center flex-1">
          {centerSlot}
        </div>
      )}

      {isCompanyArea ? (
        <button
          type="button"
          onClick={() => void handleCompanySignOut()}
          className={LOGOUT_PILL_CLASSES}
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Sair</span>
        </button>
      ) : (
        <Link
          to={authHref}
          aria-label={isLoggedIn ? 'Abrir meu perfil' : 'Entrar ou criar conta'}
          className={AUTH_PILL_CLASSES}
        >
          <span>{authLabel}</span>
          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}