import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-[#3B0B36] text-white mt-12 sm:mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <div className="text-xl sm:text-2xl font-black flex items-center gap-1.5">
            <span aria-hidden="true">✳</span>
            <span>nísia</span>
          </div>
          <p className="text-xs text-white/75 mt-1">Carreira, no seu ritmo.</p>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs sm:text-sm text-white/90">
          <Link to="/perfil" className="hover:underline">Privacidade</Link>
          <Link to="/trilhas" className="hover:underline">Trilhas</Link>
          <Link to="/vagas" className="hover:underline">Vagas</Link>
          <span className="text-white/55 text-xs">© 2026 nísia</span>
        </div>
      </div>
    </footer>
  );
}