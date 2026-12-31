import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#1F1F1F] bg-[#32112D] text-[#FAF6F0]">
      <div className="mx-auto max-w-[1312px] px-5 sm:px-6 lg:px-0 py-7 grid grid-cols-1 sm:grid-cols-[1fr_auto] items-center gap-6">
        <div className="min-w-0">
          <Link to="/" className="inline-flex items-center gap-1.5 text-[28px] font-extrabold leading-[1.25] tracking-[-0.07em] text-[#FAF6F0]">
            <span aria-hidden="true">✳</span>
            <span>nísia</span>
          </Link>
          <p className="text-xs text-[#F4DDED] mt-1">
            Carreira feita por e para mulheres.
          </p>
        </div>

        <nav
          aria-label="Links do rodapé"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-[13px] font-semibold text-[#FCE3F4] sm:justify-end"
        >
          <Link to="/analise" className="hover:underline">Análise</Link>
          <Link to="/trilhas" className="hover:underline">Trilhas</Link>
          <Link to="/vagas" className="hover:underline">Vagas</Link>
          <Link to="/cursos" className="hover:underline">Cursos</Link>
          <Link to="/perfil" className="hover:underline">Privacidade</Link>
          <span className="text-[#F4DDED]/70 text-xs">© 2026 nísia</span>
        </nav>
      </div>
    </footer>
  );
}