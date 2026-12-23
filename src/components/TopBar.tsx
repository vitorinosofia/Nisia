import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, User } from 'lucide-react';

interface TopBarProps {
  variant?: 'home' | 'default';
  centerSlot?: ReactNode;
}

export function TopBar({ variant = 'default', centerSlot }: TopBarProps) {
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
          to="/perfil"
          className="justify-self-end bg-[#9CC322] text-[#6B0F62] border-[1.5px] border-[#1F1F1F] rounded-full px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 hover:opacity-95 transition-opacity"
        >
          <span>Entrar / Criar conta</span>
          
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

      {/* Meu perfil à direita (fundo lilás suave #F2E8F0 igual ao print) */}
      <Link
        to="/perfil"
        className="bg-[#F2E8F0] text-[#6B0F62] rounded-full px-4 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 hover:bg-[#F4E7F1] transition-colors"
      >
        <span>Meu perfil</span>
        <User className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}