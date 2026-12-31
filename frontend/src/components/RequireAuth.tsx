import { useEffect, useState, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { savePendingRedirect } from '../lib/pendingRedirect';

interface RequireAuthProps {
  children: ReactNode;
}

export function RequireAuth({ children }: RequireAuthProps) {
  const location = useLocation();
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (active) setSession(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) setSession(nextSession);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  if (session === undefined) {
    return (
      <div className="w-full max-w-3xl mx-auto py-12 px-4">
        <div className="nisia-card p-6 text-xs font-bold text-[#57454F]">
          Verificando sua sessão...
        </div>
      </div>
    );
  }

  if (!session) {
    savePendingRedirect({
      pathname: location.pathname,
      search: location.search,
      state: location.state,
    });

    return (
      <Navigate
        to="/entrar"
        replace
        state={{ from: { pathname: location.pathname, search: location.search, state: location.state } }}
      />
    );
  }

  return <>{children}</>;
}