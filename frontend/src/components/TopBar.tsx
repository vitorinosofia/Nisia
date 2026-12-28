import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { User, ArrowUpRight } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface TopBarProps {
  variant?: 'home' | 'default';
  centerSlot?: ReactNode;
}

export function TopBar({ variant = 'default', centerSlot }: TopBarProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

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

  if (variant === 'home') {
    return (
      <div className="max-w-[1440px] mx-auto px-5 lg:px-16 pt-3 pb-1.5 grid grid-cols-3 items-center">
        {/* Espaçador esquerdo para centralizar perfeitamente a marca no meio */}
        <div aria-hidden="true" />

        {/* Marca centralizada */}
        <Link
          to="/"
          className="justify-self-center text-[24px] lg:text-[32px] font-extrabold leading-[1.25] tracking-[-0.07em] text-[#6B0F62] flex items-center gap-1.5"
        >
          <span aria-hidden="true">✳</span>
          <span>nísia</span>
        </Link>

        {/* Botão verde-limão à direita */}
        <Link
          to={isLoggedIn ? '/perfil' : '/entrar'}
          className="justify-self-end bg-[#9CC322] text-[#6B0F62] border-[1.5px] border-[#1F1F1F] rounded-full px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 hover:opacity-95 transition-opacity"
        >
          <span>{isLoggedIn ? 'Meu perfil' : 'Entrar / Criar conta'}</span>
          {isLoggedIn ? (
            <User className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full flex items-center justify-between gap-4">
      {/* Marca à esquerda */}
      <Link
        to="/"
        className="text-[24px] lg:text-[32px] font-extrabold leading-[1.25] tracking-[-0.07em] text-[#6B0F62] flex items-center gap-1.5 shrink-0"
      >
        <span aria-hidden="true">✳</span>
        <span>nísia</span>
      </Link>

      {/* Pílula rosa no centro (desktop) */}
      <div className="hidden lg:flex justify-center flex-1">
        {centerSlot}
      </div>

      {/* Meu perfil ou Entrar à direita */}
      <Link
        to={isLoggedIn ? '/perfil' : '/entrar'}
        className="bg-[#F2E8F0] text-[#6B0F62] rounded-full px-4 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 hover:bg-[#F4E7F1] transition-colors"
      >
        <span>{isLoggedIn ? 'Meu perfil' : 'Entrar'}</span>
        <User className="w-3.5 h-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}