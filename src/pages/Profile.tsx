import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { PageHeader } from '../components/PageHeader';

export function Perfil() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setMessage(error ? error.message : 'Login realizado com sucesso.');
  }

  async function handleSignUp() {
    setMessage('');
    const { error } = await supabase.auth.signUp({ email, password });
    setMessage(error ? error.message : 'Conta criada.');
  }

  return (
    <div className="max-w-xl space-y-6">
      <PageHeader
        eyebrow="Minha conta"
        title="Perfil e privacidade"
        subtitle="Acesse sua conta e gerencie seus dados conforme a LGPD."
      />

      <form onSubmit={handleSignIn} className="nisia-card p-5 sm:p-6 space-y-4">
        <div>
          <label className="block text-xs font-bold mb-1">E-mail</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-[#1F1F1F]/30 rounded-xl"
          />
        </div>

        <div>
          <label className="block text-xs font-bold mb-1">Senha</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-[#1F1F1F]/30 rounded-xl"
          />
        </div>

        {message && <p className="text-xs font-semibold text-[#6B0F62]">{message}</p>}

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button type="submit" className="nisia-btn-primary text-xs px-5 py-2.5">
            Entrar
          </button>
          <button
            type="button"
            onClick={handleSignUp}
            className="bg-[#F78AD0] text-[#1F1F1F] border-[1.5px] border-[#1F1F1F] rounded-full font-bold text-xs px-5 py-2.5"
          >
            Criar conta
          </button>
        </div>
      </form>
    </div>
  );
}