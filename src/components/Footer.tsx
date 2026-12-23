import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-[#32112D] text-[#FAF6F0] mt-16">
      <div className="max-w-[1440px] mx-auto px-[22px] lg:px-16 py-8 lg:min-h-[135px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <div className="text-[28px] font-extrabold leading-[1.25] tracking-[-0.07em] text-[#FAF6F0] flex items-center gap-1.5">
            <span aria-hidden="true">✳</span>
            <span>nísia</span>
          </div>
          <p className="text-xs text-[#F4DDED] mt-1">
            Carreira feita por e para mulheres.
          </p>
        </div>

        <nav
          aria-label="Links do rodapé"
          className="flex flex-wrap items-center gap-5 text-xs sm:text-[13px] font-semibold text-[#FCE3F4]"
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