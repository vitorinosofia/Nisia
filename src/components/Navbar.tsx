import { TopBar } from './TopBar';
import { NavPill } from './NavPill';

export function Navbar() {
  return (
    <header className="w-full relative z-20">
      <TopBar />

      {/* Mobile: barra logo abaixo do topo */}
      <div className="px-4 pt-3 flex justify-center lg:hidden">
        <NavPill />
      </div>

      {/* Desktop: flutuando abaixo da linha do header, por cima do hero */}
      <div className="hidden lg:flex justify-center w-full absolute left-0 top-full mt-5 pointer-events-none">
        <NavPill className="pointer-events-auto" />
      </div>
    </header>
  );
}