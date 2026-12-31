import { type FormEvent, useId, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { COMPANY_FOCUS_PLUM } from '../../components/CompanyShell';
import { supabase } from '../../lib/supabase';

export function CompanyAuth() {
  const navigate = useNavigate();
  const location = useLocation();
  const isSignup = location.pathname === '/empresas/cadastro';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const headingId = useId();
  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const passwordHintId = useId();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              account_type: 'company',
              company_name: name.trim(),
            },
          },
        });
        if (error) throw error;

        if (data.user && data.session) {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            full_name: name.trim(),
            updated_at: new Date().toISOString(),
          });
          navigate('/empresas/dashboard', { replace: true });
          return;
        }

        setErrorMsg('Conta criada. Confirme o e-mail antes de entrar no painel empresarial.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        navigate('/empresas/dashboard', { replace: true });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Não foi possível concluir o acesso.';
      setErrorMsg(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#FAF6F0] text-[#251823]">
      <header className="w-full border-b border-[#1F1F1F]/25 bg-[#FAF6F0]">
        <div className="max-w-[1360px] mx-auto px-5 lg:px-12 py-4 flex items-center justify-between">
          <Link
            to="/"
            className={`text-[24px] lg:text-[30px] font-extrabold tracking-[-0.07em] text-[#6B0F62] flex items-center gap-1.5 rounded-[8px] ${COMPANY_FOCUS_PLUM}`}
          >
            <span aria-hidden="true">✳</span>
            <span>nísia</span>
          </Link>
          <Link
            to="/empresas"
            className={`rounded-full border border-[#6B0F62] text-[#6B0F62] px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#F4E7F1] transition-colors ${COMPANY_FOCUS_PLUM}`}
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Voltar</span>
          </Link>
        </div>
      </header>

      <main aria-labelledby={headingId} className="flex-1 flex items-center justify-center px-4 sm:px-8 py-8">
        <div className="w-full max-w-[1220px] bg-[#FFFDFA] border border-[#1F1F1F] rounded-[24px] overflow-hidden grid grid-cols-1 lg:grid-cols-2">
          <section className="px-6 sm:px-12 lg:px-16 py-10 sm:py-14 flex flex-col justify-center">
            <form onSubmit={handleSubmit} className="w-full max-w-[400px] mx-auto space-y-5">
              <div className="space-y-1.5">
                <h1
                  id={headingId}
                  className="text-[32px] sm:text-[40px] font-extrabold text-[#6B0F62] leading-[1.08] tracking-[-0.03em]"
                >
                  {isSignup ? 'Cadastre sua empresa' : 'Entre na sua conta'}
                </h1>
                <p className="text-[13px] sm:text-[14px] text-[#57454F] leading-snug">
                  {isSignup
                    ? 'Crie sua conta para publicar vagas e encontrar talentos.'
                    : 'Acesse sua conta empresarial.'}
                </p>
              </div>

              {isSignup && (
                <div className="space-y-1">
                  <label htmlFor={nameId} className="block text-[12px] font-extrabold text-[#251823]">
                    Nome da empresa
                  </label>
                  <input
                    id={nameId}
                    className={`nisia-input text-[13px] ${COMPANY_FOCUS_PLUM}`}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Lumina Tech"
                    required
                  />
                </div>
              )}

              <div className="space-y-1">
                <label htmlFor={emailId} className="block text-[12px] font-extrabold text-[#251823]">
                  E-mail corporativo
                </label>
                <input
                  id={emailId}
                  className={`nisia-input text-[13px] ${COMPANY_FOCUS_PLUM}`}
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="rh@empresa.com"
                  required
                />
              </div>

              <div className="space-y-1">
                <label htmlFor={passwordId} className="block text-[12px] font-extrabold text-[#251823]">
                  Senha
                </label>
                <input
                  id={passwordId}
                  className={`nisia-input text-[13px] ${COMPANY_FOCUS_PLUM}`}
                  type="password"
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                  aria-describedby={isSignup ? passwordHintId : undefined}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={isSignup ? 'Crie uma senha' : 'Sua senha'}
                  minLength={8}
                  required
                />
                {isSignup && (
                  <span id={passwordHintId} className="block text-[11px] text-[#57454F] pt-0.5">
                    Use pelo menos 8 caracteres.
                  </span>
                )}
              </div>

              {errorMsg && (
                <p role="alert" className="rounded-[12px] border border-[#8E213C]/30 bg-[#FCE9EB] px-3.5 py-2.5 text-[12px] font-bold text-[#8E213C]">
                  {errorMsg}
                </p>
              )}

              <button type="submit" disabled={submitting} className={`nisia-btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50 ${COMPANY_FOCUS_PLUM}`}>
                <span>{submitting ? 'Processando...' : isSignup ? 'Criar conta empresarial' : 'Entrar'}</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <p className="text-[12px] text-center text-[#57454F] pt-1">
                {isSignup ? 'Já tem uma conta?' : 'Ainda não tem conta?'}{' '}
                <Link
                  to={isSignup ? '/empresas/entrar' : '/empresas/cadastro'}
                  className={`font-extrabold text-[#6B0F62] underline rounded-[4px] ${COMPANY_FOCUS_PLUM}`}
                >
                  {isSignup ? 'Entrar' : 'Cadastrar empresa'}
                </Link>
              </p>
            </form>
          </section>

          <div className="hidden lg:flex border-l border-[#1F1F1F] bg-[#9CC322] min-h-[620px] overflow-hidden">
            <img
              src={isSignup ? '/hero-empresas1.svg' : '/hero-empresa2.svg'}
              alt={
                isSignup
                  ? 'Ilustração de empresas encontrando talentos na nísia'
                  : 'Ilustração de empresa acessando a nísia'
              }
              className="w-full h-full max-h-[620px] object-cover object-center block"
            />
          </div>
        </div>
      </main>
    </div>
  );
}