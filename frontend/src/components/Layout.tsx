import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

const AUTH_ROUTES = ['/entrar', '/redefinir-senha', '/empresas/entrar', '/empresas/cadastro'];

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const isAuthScreen = AUTH_ROUTES.includes(pathname);

  if (isAuthScreen) {
    return (
      <div className="min-h-screen w-full bg-[#FAF6F0] text-[#251823] overflow-x-hidden">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#251823] overflow-x-hidden">
      <Navbar />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pb-8">
        {children}
      </main>
      <Footer />
    </div>
  );
}