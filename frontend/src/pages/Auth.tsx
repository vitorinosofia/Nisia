import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { consumePendingRedirect } from '../lib/pendingRedirect';
import { AuthEditorialPanel } from '../components/AuthEditorialPanel';

type AuthMode = 'login' | 'signup';

interface LocationFromState {
  pathname?: string;
  search?: string;
  state?: unknown;
}

export function Auth() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode: AuthMode = searchParams.get('modo') === 'cadastro' ? 'signup' : 'login';

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  function resolvePostLoginRedirect() {
    const stored = consumePendingRedirect();
    if (stored) {
      navigate(`${stored.pathname}${stored.search ?? ''}`, {
        replace: true,
        state: stored.state,
      });
      return;
    }

    const stateFrom = (location.state as { from?: LocationFromState } | null)?.from;
    if (stateFrom?.pathname?.startsWith('/')) {
      navigate(`${stateFrom.pathname}${stateFrom.search ?? ''}`, {
        replace: true,
        state: stateFrom.state,
      });
      return;
    }

    navigate('/perfil', { replace: true });
  }

  useEffect(() => {
    setMode(searchParams.get('modo') === 'cadastro' ? 'signup' : 'login');

    const oauthError =
      searchParams.get('error_description') ||
      searchParams.get('error');
    if (oauthError) {
      setErrorMsg(
        oauthError === 'access_denied'
          ? 'O acesso com Google foi cancelado.'
          : 'Não foi possível concluir o acesso com Google. Tente novamente.',
      );
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (active && data.session) {
        resolvePostLoginRedirect();
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (active && event === 'SIGNED_IN' && session) {
        resolvePostLoginRedirect();
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function switchMode(next: AuthMode) {
    setErrorMsg(null);
    setInfoMsg(null);
    setMode(next);
    setSearchParams(next === 'signup' ? { modo: 'cadastro' } : {});
  }

  async function handleGoogleAuth() {
    setErrorMsg(null);
    setInfoMsg(null);
    setGoogleLoading(true);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/entrar`,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });

      if (error) throw error;
    } catch (err) {
      const raw = err instanceof Error ? err.message : '';
      setErrorMsg(
        raw
          ? `Não foi possível iniciar o acesso com Google: ${raw}`
          : 'Não foi possível iniciar o acesso com Google.',
      );
      setGoogleLoading(false);
    }
  }

  async function handleForgotPassword() {
    setErrorMsg(null);
    setInfoMsg(null);
    if (!email.trim()) {
      setErrorMsg('Digite seu e-mail no campo acima para receber o link de redefinição.');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/redefinir-senha`,
    });
    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
    } else {
      setInfoMsg('Enviamos um link para redefinir sua senha. Confira sua caixa de entrada e o spam.');
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg('Preencha e-mail e senha para continuar.');
      return;
    }

    if (mode === 'signup' && password.length < 8) {
      setErrorMsg('Use pelo menos 8 caracteres na senha.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;

        if (!rememberMe) {
          sessionStorage.setItem('nisia_session_only', '1');
        } else {
          sessionStorage.removeItem('nisia_session_only');
        }

        resolvePostLoginRedirect();
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/entrar`,
          data: {
            full_name: fullName.trim() || null,
          },
        },
      });
      if (error) throw error;

      if (data.user) {
        await supabase.from('profiles').upsert(
          {
            id: data.user.id,
            full_name: fullName.trim() || null,
            lgpd_consent_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' },
        );
      }

      if (!data.session) {
        setInfoMsg('Conta criada! Verifique seu e-mail para confirmar o acesso e entre em seguida.');
        return;
      }

      resolvePostLoginRedirect();
    } catch (err) {
      const raw = err instanceof Error ? err.message : '';
      if (raw.toLowerCase().includes('email not confirmed')) {
        setErrorMsg('Seu e-mail ainda não foi confirmado. Verifique sua caixa de entrada ou spam.');
      } else if (raw.toLowerCase().includes('invalid login credentials')) {
        setErrorMsg('E-mail ou senha incorretos.');
      } else {
        setErrorMsg(raw || 'Não foi possível concluir o acesso agora.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#FAF6F0] text-[#251823]">
      {/* Topbar limpa idêntica aos prints */}
      <header className="w-full border-b border-[#1F1F1F]/25 bg-[#FAF6F0]">
        <div className="max-w-[1360px] mx-auto px-5 lg:px-12 py-4 flex items-center justify-between">
          <Link
            to="/"
            className="text-[24px] lg:text-[30px] font-extrabold tracking-[-0.07em] text-[#6B0F62] flex items-center gap-1.5"
          >
            <span aria-hidden="true">✳</span>
            <span>nísia</span>
          </Link>

          {mode === 'login' ? (
            <Link
              to="/"
              aria-label="Voltar ao início"
              className="w-10 h-10 rounded-full border border-[#6B0F62] text-[#6B0F62] inline-flex items-center justify-center hover:bg-[#F4E7F1] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
          ) : (
            <Link
              to="/"
              className="rounded-full border border-[#6B0F62] text-[#6B0F62] px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#F4E7F1] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar ao início</span>
            </Link>
          )}
        </div>
      </header>

      {/* Card central dividido em 2 colunas no desktop */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-8 py-8">
        <div className="w-full max-w-[1220px] bg-[#FFFDFA] border border-[#1F1F1F] rounded-[24px] overflow-hidden grid grid-cols-1 lg:grid-cols-2">
          {/* Coluna esquerda: Formulário */}
          <div className="px-6 sm:px-12 lg:px-16 py-10 sm:py-14 flex flex-col justify-center">
            <div className="w-full max-w-[400px] mx-auto space-y-5">
              <div className="space-y-1.5">
                <h1 className="text-[32px] sm:text-[40px] font-extrabold text-[#6B0F62] leading-[1.08] tracking-[-0.03em]">
                  {mode === 'login' ? 'Entre na sua conta' : 'Crie sua conta'}
                </h1>
                <p className="text-[13px] sm:text-[14px] text-[#57454F] leading-snug">
                  {mode === 'login'
                    ? 'Acesse seu perfil e continue de onde parou.'
                    : 'Crie seu perfil para explorar vagas e trilhas de aprendizagem.'}
                </p>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-[12px] border border-[#8E213C]/30 bg-[#FCE9EB] text-[#8E213C] px-3.5 py-2.5 text-xs font-semibold"
                >
                  {errorMsg}
                </div>
              )}

              {infoMsg && (
                <div className="rounded-[12px] border border-[#354707]/30 bg-[#EFF5D7] text-[#354707] px-3.5 py-2.5 text-xs font-semibold">
                  {infoMsg}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3.5">
                {mode === 'signup' && (
                  <label className="block space-y-1">
                    <span className="text-[12px] font-extrabold text-[#251823]">
                      Nome completo
                    </span>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Como podemos chamar você?"
                      className="nisia-input text-[13px]"
                    />
                  </label>
                )}

                <label className="block space-y-1">
                  <span className="text-[12px] font-extrabold text-[#251823]">E-mail</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Seu e-mail"
                    className="nisia-input text-[13px]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[12px] font-extrabold text-[#251823]">Senha</span>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={mode === 'signup' ? 8 : 6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'login' ? 'Sua senha' : 'Crie uma senha'}
                      className="nisia-input text-[13px] pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B0F62]/80 hover:text-[#6B0F62]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {mode === 'signup' && (
                    <span className="block text-[11px] text-[#57454F] pt-0.5">
                      Use pelo menos 8 caracteres.
                    </span>
                  )}
                </label>

                {mode === 'login' && (
                  <div className="flex items-center justify-between gap-2 pt-0.5 text-[12px]">
                    <label className="inline-flex items-center gap-2 text-[#57454F] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="rounded accent-[#6B0F62]"
                      />
                      <span>Manter sessão iniciada</span>
                    </label>

                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="font-extrabold text-[#6B0F62] hover:underline"
                    >
                      Esqueceu a senha?
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="nisia-btn-primary w-full mt-1 disabled:opacity-50"
                >
                  <span>
                    {loading
                      ? 'Aguarde...'
                      : mode === 'login'
                        ? 'Entrar'
                        : 'Criar conta'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="relative flex items-center justify-center py-0.5">
                <div className="border-t border-[#DACECA] w-full" />
                <span className="bg-[#FFFDFA] px-3 text-[11px] font-bold text-[#57454F]">ou</span>
                <div className="border-t border-[#DACECA] w-full" />
              </div>

              <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={googleLoading || loading}
                className="w-full min-h-[44px] rounded-full border border-[#DACECA] bg-[#FFFDFA] hover:bg-[#FAF6F0] px-4 text-[13px] font-bold text-[#6B0F62] inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-50 disabled:cursor-wait"
              >
                <span className="font-extrabold text-[15px]" aria-hidden="true">G</span>
                <span>{googleLoading ? 'Abrindo Google...' : 'Continuar com Google'}</span>
              </button>

              {mode === 'signup' && (
                <p className="text-[11px] text-center text-[#57454F] leading-relaxed">
                  Ao criar uma conta, você concorda com os{' '}
                  <Link to="/perfil" className="underline font-bold text-[#6B0F62]">
                    Termos de Uso
                  </Link>{' '}
                  e confirma que leu o{' '}
                  <Link to="/perfil" className="underline font-bold text-[#6B0F62]">
                    Aviso de Privacidade
                  </Link>
                  .
                </p>
              )}

              <p className="text-[12px] text-center text-[#57454F] pt-1">
                {mode === 'login' ? (
                  <>
                    Ainda não tem conta?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className="font-extrabold text-[#6B0F62] underline"
                    >
                      Criar conta
                    </button>
                  </>
                ) : (
                  <>
                    Já tem conta?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="font-extrabold text-[#6B0F62] underline"
                    >
                      Entrar
                    </button>
                  </>
                )}
              </p>
            </div>
          </div>

          <AuthEditorialPanel mode={mode} />
        </div>
      </main>

      <footer className="max-w-[1360px] w-full mx-auto px-5 lg:px-12 py-4 flex items-center justify-between text-[12px] text-[#57454F]">
        <span>© 2026 nísia</span>
        <Link to="/perfil" className="font-bold text-[#6B0F62] hover:underline">
          Aviso de Privacidade
        </Link>
      </footer>
    </div>
  );
}