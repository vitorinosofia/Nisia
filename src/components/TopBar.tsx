import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export function TopBar() {
  return (
    <div className="w-full bg-[#FAF6F0] border-b-[1.5px] border-[#1F1F1F] px-4 sm:px-8 py-3.5">
      <div className="relative flex items-center justify-between min-h-[40px]">
        <div className="hidden md:block w-36" aria-hidden="true" />

        <Link
          to="/"
          className="md:absolute md:left-1/2 md:-translate-x-1/2 text-2xl sm:text-3xl font-black tracking-tight text-[#6B0F62] flex items-center gap-1.5"
        >
          <span className="text-2xl sm:text-3xl leading-none" aria-hidden="true">✳</span>
          <span className="font-slackey font-normal">nísia</span>
        </Link>

        <Link
          to="/perfil"
          className="bg-[#9CC322] text-[#1F1F1F] border-[1.5px] border-[#1F1F1F] rounded-full px-4 sm:px-5 py-2 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 hover:opacity-95 transition-opacity shrink-0"
        >
          <span>Entrar / Criar conta</span>
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}