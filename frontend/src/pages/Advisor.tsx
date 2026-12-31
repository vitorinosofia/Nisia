import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Send } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { savePendingRedirect } from '../lib/pendingRedirect';


const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

interface Job {
  id: string;
  title: string;
  company: string | null;
  location: string | null;
  description: string | null;
  apply_url: string | null;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  areas?: string[];
  jobs?: Job[];
}

const SUGGESTIONS = [
  'Quais vagas mais combinam comigo?',
  'Que área eu deveria seguir?',
  'O que preciso estudar agora?',
];

/** Pega o maior texto de um objeto (conteúdo do currículo), sem depender do nome do campo. */
function longestText(data: unknown): string {
  if (typeof data === 'string') return data.length > 200 ? data : '';
  if (!data || typeof data !== 'object') return '';
  return Object.values(data)
    .map(longestText)
    .reduce((best, text) => (text.length > best.length ? text : best), '');
}

async function loadResumeText(userId: string): Promise<string> {
  const [{ data: profile }, { data: resumes }] = await Promise.all([
    supabase.from('profiles').select('active_resume_id').eq('id', userId).maybeSingle(),
    supabase.from('resumes').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
  ]);

  const resume = resumes?.find((r) => r.id === profile?.active_resume_id) ?? resumes?.[0];
  if (!resume) return '';

  const stored = longestText(resume);
  if (stored) return stored;

  if (!resume.file_path?.toLowerCase().endsWith('.pdf')) return '';
  const { data: file } = await supabase.storage.from('resumes').download(resume.file_path);
  return file ? extractPdf(file) : '';
}

async function extractPdf(file: Blob): Promise<string> {
  const form = new FormData();
  form.append('file', new File([file], 'curriculo.pdf', { type: 'application/pdf' }));
  const response = await fetch(`${API_URL}/extract-pdf`, { method: 'POST', body: form });
  return response.ok ? longestText(await response.json()) : '';
}

/** Envia ao Gemini só as 40 vagas com mais palavras em comum com o currículo. */
function preselect(jobs: Job[], resumeText: string): Job[] {
  const words = new Set(resumeText.toLowerCase().match(/[\p{L}+#]{3,}/gu) ?? []);
  const score = (job: Job) =>
    new Set(job.title.toLowerCase().match(/[\p{L}+#]{3,}/gu)?.filter((w) => words.has(w))).size;
  return [...jobs].sort((a, b) => score(b) - score(a)).slice(0, 40);
}

export function Advisor() {
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo =
    typeof (location.state as { returnTo?: string } | null)?.returnTo === 'string'
      ? (location.state as { returnTo: string }).returnTo
      : '/vagas';
  const [resumeText, setResumeText] = useState('');
  const [draft, setDraft] = useState('');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active) return;

      if (!user) {
        const pending = { pathname: '/consultor', search: location.search, state: location.state };
        savePendingRedirect(pending);
        navigate('/entrar', { replace: true, state: { from: pending } });
        return;
      }

      try {
        const [text, { data: rows }] = await Promise.all([
          loadResumeText(user.id),
          supabase
            .from('jobs')
            .select('id, title, company, location, description, apply_url')
            .order('last_seen_at', { ascending: false })
            .limit(200),
        ]);
        if (!active) return;
        setResumeText(text);
        setJobs(rows ?? []);
      } catch {
        if (!active) return;
        setError('Não consegui ler seu currículo salvo. Cole o texto abaixo.');
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [location.search, location.state, navigate]);

  useEffect(() => {
    if (messages.length) endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, sending]);

  async function send(text: string) {
    const content = text.trim().slice(0, 1000);
    if (!content || sending) return;

    const history: Message[] = [...messages, { role: 'user', content }];
    setMessages(history);
    setInput('');
    setSending(true);
    setError(null);

    try {
      const options = preselect(jobs, resumeText);
      const response = await fetch(`${API_URL}/career-chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resume_text: resumeText.slice(0, 20000),
          messages: history.slice(-12).map((msg) => ({
            role: msg.role,
            content: msg.content.slice(0, 4000),
          })),
          jobs: options.map(({ apply_url: _applyUrl, ...job }) => ({
            ...job,
            id: String(job.id),
          })),
        }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const data = (await response.json()) as { reply: string; areas: string[]; job_ids: string[] };
      setMessages([
        ...history,
        {
          role: 'assistant',
          content: data.reply,
          areas: data.areas,
          jobs: options.filter((job) => data.job_ids.includes(String(job.id))),
        },
      ]);
    } catch {
      setMessages(messages);
      setInput(content);
      setError('Não consegui responder agora. Tente enviar de novo.');
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void send(input);
  }

  const ready = resumeText.length >= 50;

  return (
    <div className="w-full max-w-[860px] mx-auto px-5 pt-8 sm:pt-12 pb-10 space-y-6">
      <header className="space-y-2">
        <Link
          to={returnTo}
          className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-[#6B0F62] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Voltar para vagas
        </Link>
        <h1 className="text-[36px] sm:text-[44px] font-extrabold text-[#6B0F62] leading-[1.08] tracking-[-0.03em]">
          Consultora nísia
        </h1>
        <p className="text-[14px] text-[#57454F]">
          Descubra vagas e caminhos que combinam com o seu currículo.
        </p>
      </header>

      {loading ? (
        <p role="status" className="text-[14px] text-[#57454F]">
          Lendo seu currículo...
        </p>
      ) : !ready ? (
        <section className="rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA] p-6 space-y-3">
          <p className="text-[14px] font-bold text-[#251823]">
            Não encontrei um currículo legível. Cole o texto aqui ou{' '}
            <Link to="/perfil" className="underline text-[#6B0F62]">
              salve um no perfil
            </Link>
            .
          </p>
          <textarea
            rows={8}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label="Texto do currículo"
            className="nisia-input text-[13px]"
          />
          <button
            type="button"
            disabled={draft.trim().length < 50}
            onClick={() => setResumeText(draft.trim())}
            className="nisia-btn-primary disabled:opacity-50"
          >
            Usar este currículo
          </button>
        </section>
      ) : (
        <section className="rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA] overflow-hidden">
          <div aria-live="polite" className="h-[55vh] min-h-[320px] overflow-y-auto p-4 sm:p-5 space-y-4">
            <p className="max-w-[85%] rounded-[16px] bg-[#F4E7F1] px-4 py-3 text-[14px] text-[#251823]">
              Oi! Já li seu currículo. O que você quer descobrir?
            </p>

            {messages.map((message, index) => (
              <div key={index} className={message.role === 'user' ? 'flex justify-end' : 'space-y-2'}>
                <p
                  className={`max-w-[85%] w-fit whitespace-pre-wrap rounded-[16px] px-4 py-3 text-[14px] leading-relaxed ${
                    message.role === 'user'
                      ? 'bg-[#6B0F62] text-[#FFFDFA]'
                      : 'bg-[#F4E7F1] text-[#251823]'
                  }`}
                >
                  {message.content}
                </p>

                {!!message.areas?.length && (
                  <div className="flex flex-wrap gap-2">
                    {message.areas.map((area) => (
                      <span
                        key={area}
                        className="rounded-full bg-[#EFF5D7] px-3 py-1 text-[12px] font-extrabold text-[#354707]"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                )}

                {message.jobs?.map((job) => (
                  <div key={job.id} className="max-w-[85%] rounded-[14px] border border-[#DACECA] px-4 py-3">
                    <p className="text-[14px] font-extrabold text-[#251823]">{job.title}</p>
                    <p className="text-[12px] text-[#57454F]">
                      {[job.company, job.location].filter(Boolean).join(' · ')}
                    </p>
                    {/^https?:\/\//i.test(job.apply_url ?? '') && (
                      <a
                        href={job.apply_url!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-[12px] font-extrabold text-[#6B0F62] hover:underline"
                      >
                        Ver vaga <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            ))}

            {sending && <p className="text-[13px] text-[#57454F] animate-pulse">Analisando...</p>}
            <div ref={endRef} />
          </div>

          <div className="border-t border-[#DACECA] p-3 sm:p-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  disabled={sending}
                  onClick={() => void send(suggestion)}
                  className="rounded-full border border-[#DACECA] px-3 py-1.5 text-[12px] font-bold text-[#251823] hover:bg-[#F4E7F1] disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={1000}
                placeholder="Escreva sua pergunta..."
                aria-label="Sua pergunta"
                className="nisia-input flex-1 text-[14px]"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Enviar"
                className="nisia-btn-primary disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </section>
      )}

      {error && (
        <p role="alert" className="rounded-[14px] bg-[#FCE9EB] px-4 py-3 text-[13px] font-bold text-[#8E213C]">
          {error}
        </p>
      )}
    </div>
  );
}

export { Advisor as Consultor };
export default Advisor;