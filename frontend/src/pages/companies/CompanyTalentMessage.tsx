import { type FormEvent, useId, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { COMPANY_FOCUS_PLUM, CompanyShell } from '../../components/CompanyShell';
import { TALENTS } from '../../data/companyTalents';

export function CompanyTalentMessage() {
  const { id } = useParams();
  const talent = TALENTS.find((item) => item.id === id) ?? TALENTS[0];
  const [subject, setSubject] = useState(`Oportunidade na Lumina Tech para ${talent.name}`);
  const [message, setMessage] = useState(
    `Olá, ${talent.name.split(' ')[0]}!\n\nVimos seu perfil na nísia e gostaríamos de conversar sobre uma oportunidade na Lumina Tech.\n\nVocê teria disponibilidade para uma conversa?\n\nAtenciosamente,\nEquipe Lumina Tech`,
  );
  const [copiedField, setCopiedField] = useState<'all' | 'email' | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const toId = useId();
  const subjectId = useId();
  const messageId = useId();

  const mailtoUrl = useMemo(() => {
    return `mailto:${encodeURIComponent(talent.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  }, [talent.email, subject, message]);

  const gmailWebUrl = useMemo(() => {
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(talent.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  }, [talent.email, subject, message]);

  async function handleCopyAll() {
    const fullText = `Para: ${talent.email}\nAssunto: ${subject}\n\n${message}`;
    await navigator.clipboard?.writeText(fullText);
    setCopiedField('all');
    setStatusNotice('Mensagem completa copiada! Agora é só colar no seu e-mail.');
    window.setTimeout(() => setCopiedField(null), 2200);
  }

  async function handleCopyEmail() {
    await navigator.clipboard?.writeText(talent.email);
    setCopiedField('email');
    window.setTimeout(() => setCopiedField(null), 2000);
  }

  function handleOpenMailApp() {
    setStatusNotice(
      'Tentando abrir seu aplicativo de e-mail. Se nada abrir, use "Abrir no Gmail" ou "Copiar mensagem".',
    );
    const anchor = document.createElement('a');
    anchor.href = mailtoUrl;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void handleCopyAll();
  }

  return (
    <CompanyShell title="Enviar mensagem" active="talents">
      <Link
        to={`/empresas/talentos/${talent.id}`}
        className={`inline-flex items-center gap-2 text-xs font-extrabold mb-5 text-[#57454F] hover:text-[#251823] rounded-[6px] ${COMPANY_FOCUS_PLUM}`}
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Voltar ao perfil</span>
      </Link>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-5">
        <form onSubmit={handleSubmit} className="nisia-card p-5 sm:p-6 space-y-5">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#57454F]">
              Nova mensagem
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-[#251823]">
              Contato com {talent.name}
            </h2>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={toId} className="block text-xs font-extrabold text-[#251823]">
                Para
              </label>
              <button
                type="button"
                onClick={handleCopyEmail}
                className={`inline-flex items-center gap-1 text-[11px] font-extrabold text-[#6B0F62] hover:underline rounded ${COMPANY_FOCUS_PLUM}`}
              >
                {copiedField === 'email' ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>E-mail copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copiar e-mail</span>
                  </>
                )}
              </button>
            </div>
            <input
              id={toId}
              className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
              value={talent.email}
              readOnly
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor={subjectId} className="block text-xs font-extrabold text-[#251823]">
              Assunto
            </label>
            <input
              id={subjectId}
              className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor={messageId} className="block text-xs font-extrabold text-[#251823]">
              Mensagem
            </label>
            <textarea
              id={messageId}
              className={`nisia-input min-h-64 resize-y ${COMPANY_FOCUS_PLUM}`}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              required
            />
          </div>

          {statusNotice && (
            <p
              role="status"
              className="rounded-[12px] border border-[#1F1F1F] bg-[#EFF5D7] px-4 py-2.5 text-xs font-bold text-[#251823]"
            >
              {statusNotice}
            </p>
          )}

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className={`nisia-btn-primary w-full sm:w-auto ${COMPANY_FOCUS_PLUM}`}
              >
                {copiedField === 'all' ? (
                  <Check className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{copiedField === 'all' ? 'Mensagem copiada' : 'Copiar mensagem'}</span>
              </button>

              <a
                href={gmailWebUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`nisia-btn-secondary w-full sm:w-auto ${COMPANY_FOCUS_PLUM}`}
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>Abrir no Gmail</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>

            <button
              type="button"
              onClick={handleOpenMailApp}
              className={`text-xs font-bold text-[#57454F] hover:text-[#6B0F62] underline underline-offset-4 rounded ${COMPANY_FOCUS_PLUM}`}
            >
              Ou tentar abrir no aplicativo de e-mail padrão
            </button>
          </div>
        </form>

        <aside aria-label="Resumo da destinatária" className="nisia-card p-5 h-fit">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#F4E7F1] border border-[#DACECA] flex items-center justify-center text-sm font-extrabold text-[#6B0F62] shrink-0">
              {talent.initials}
            </div>
            <div>
              <p className="text-sm font-extrabold text-[#251823]">{talent.name}</p>
              <p className="text-xs text-[#57454F]">{talent.role}</p>
            </div>
          </div>
          <div className="mt-4 border-t border-[#DACECA] pt-4">
            <p className="text-xs leading-relaxed text-[#57454F]">
              Copie a mensagem pronta, abra no Gmail Web ou use o atalho discreto para o app padrão do seu sistema.
            </p>
          </div>
        </aside>
      </div>
    </CompanyShell>
  );
}