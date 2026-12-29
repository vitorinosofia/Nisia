import { type FormEvent, type ReactNode, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  Check,
  ChevronRight,
  Heart,
  LayoutDashboard,
  Mail,
  MapPin,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  UserRoundSearch,
  Users,
} from 'lucide-react';

const TALENTS = [
  {
    id: 'ana-silva',
    name: 'Ana Silva',
    email: 'ana.silva@email.com',
    role: 'Desenvolvedora Frontend',
    level: 'Pleno',
    location: 'São Paulo · Remoto',
    experience: '5 anos',
    match: 96,
    skills: ['React', 'TypeScript', 'Design Systems', 'Acessibilidade'],
    initials: 'AS',
  },
  {
    id: 'mariana-lima',
    name: 'Mariana Lima',
    email: 'mariana.lima@email.com',
    role: 'Analista de Dados',
    level: 'Pleno',
    location: 'Belo Horizonte · Híbrido',
    experience: '4 anos',
    match: 91,
    skills: ['SQL', 'Python', 'Power BI', 'ETL'],
    initials: 'ML',
  },
  {
    id: 'bianca-santos',
    name: 'Bianca Santos',
    email: 'bianca.santos@email.com',
    role: 'Product Designer',
    level: 'Sênior',
    location: 'Rio de Janeiro · Remoto',
    experience: '7 anos',
    match: 88,
    skills: ['Figma', 'Pesquisa', 'UX Writing', 'Prototipação'],
    initials: 'BS',
  },
  {
    id: 'juliana-rocha',
    name: 'Juliana Rocha',
    email: 'juliana.rocha@email.com',
    role: 'Engenheira de Software',
    level: 'Sênior',
    location: 'Curitiba · Híbrido',
    experience: '8 anos',
    match: 86,
    skills: ['Node.js', 'AWS', 'Arquitetura', 'APIs'],
    initials: 'JR',
  },
];

function CompanyShell({
  title,
  children,
  active = 'dashboard',
}: {
  title: string;
  children: ReactNode;
  active?: 'dashboard' | 'talents' | 'jobs';
}) {
  const nav = [
    { id: 'dashboard', label: 'Visão geral', icon: LayoutDashboard, to: '/empresas/dashboard' },
    { id: 'talents', label: 'Encontrar talentos', icon: UserRoundSearch, to: '/empresas/talentos' },
    { id: 'jobs', label: 'Minhas vagas', icon: BriefcaseBusiness, to: '/empresas/dashboard#vagas' },
  ] as const;

  return (
    <div className="w-screen relative left-1/2 -ml-[50vw] min-h-[calc(100vh-190px)] grid grid-cols-1 lg:grid-cols-[240px_1fr]">
      <aside className="hidden lg:flex flex-col border-r border-[#1F1F1F]/20 bg-[#FFFDFA] px-5 py-7">
        <div className="flex items-center gap-3 px-2 pb-7">
          <div className="w-10 h-10 rounded-[12px] bg-[#F78AD0] border border-[#1F1F1F] flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-extrabold">Lumina Tech</p>
            <p className="text-[11px] text-[#57454F]">Conta empresarial</p>
          </div>
        </div>
        <nav className="space-y-1.5" aria-label="Área da empresa">
          {nav.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <Link
                key={item.id}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-3 rounded-[12px] text-[13px] font-bold ${
                  isActive ? 'bg-[#F4E7F1] text-[#6B0F62]' : 'text-[#57454F] hover:bg-[#FAF6F0]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <Link
          to="/empresas/vagas/nova"
          className="nisia-btn-primary mt-6 w-full"
        >
          <span>Publicar vaga</span>
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </aside>

      <main className="px-4 sm:px-6 lg:px-10 py-7 lg:py-9">
        <div className="max-w-[1180px] mx-auto">
          <h1 className="text-[30px] lg:text-[42px] font-extrabold tracking-[-0.04em] text-[#251823] mb-6">
            {title}
          </h1>
          {children}
        </div>
      </main>
    </div>
  );
}

export function CompanyHome() {
  return (
    <div className="space-y-12 sm:space-y-16">
      <section className="w-screen relative left-1/2 -ml-[50vw] grid grid-cols-1 lg:grid-cols-12 border-b border-[#1F1F1F]">
        <div className="lg:col-span-7 px-5 sm:px-10 lg:px-16 py-12 lg:py-20 flex flex-col justify-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#57454F]">
            Nísia para empresas
          </p>
          <h1 className="mt-3 max-w-3xl font-extrabold text-[42px] sm:text-[58px] lg:text-[72px] leading-[0.98] tracking-[-0.055em] text-[#6B0F62]">
            Talentos extraordinários começam com oportunidades reais.
          </h1>
          <p className="mt-5 max-w-xl text-sm sm:text-[16px] leading-relaxed text-[#57454F]">
            Conheça mulheres preparadas para tecnologia, descubra potenciais além dos currículos e construa equipes diversas com processos mais transparentes.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <Link to="/empresas/cadastro" className="nisia-btn-primary min-w-[210px]">
              Cadastrar minha empresa
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link to="/empresas/entrar" className="nisia-btn-secondary min-w-[170px]">
              Já tenho conta
            </Link>
          </div>
        </div>
        <div className="lg:col-span-5 bg-[#9CC322] min-h-[320px] lg:min-h-[520px] lg:border-l border-[#1F1F1F] flex items-center justify-center p-8">
          <div className="relative w-full max-w-[390px] aspect-[4/5]">
            <div className="absolute inset-5 rotate-3 rounded-[28px] border border-[#1F1F1F] bg-[#F78AD0]" />
            <div className="absolute inset-0 -rotate-2 rounded-[28px] border border-[#1F1F1F] bg-[#FFFDFA] p-6 flex flex-col">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#6B0F62]">Talento em destaque</span>
                <Heart className="w-5 h-5 fill-[#F78AD0] text-[#1F1F1F]" />
              </div>
              <div className="mt-8 w-24 h-24 rounded-full bg-[#F4E7F1] border border-[#1F1F1F] flex items-center justify-center text-3xl font-extrabold text-[#6B0F62]">
                AS
              </div>
              <h2 className="mt-5 text-2xl font-extrabold">Ana Silva</h2>
              <p className="text-sm font-bold text-[#57454F]">Frontend · Pleno</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {['React', 'TypeScript', 'A11y'].map((skill) => (
                  <span key={skill} className="rounded-full border border-[#DACECA] bg-[#FAF6F0] px-3 py-1 text-xs font-bold">
                    {skill}
                  </span>
                ))}
              </div>
              <div className="mt-auto rounded-[14px] bg-[#EFF5D7] border border-[#354707]/30 p-3 text-xs font-extrabold text-[#354707]">
                96% compatível com sua vaga
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { icon: Search, title: 'Encontre com contexto', text: 'Pesquise por competências, senioridade, localização e objetivos de carreira.' },
              { icon: ShieldCheck, title: 'Contrate com clareza', text: 'Vagas estruturadas, critérios objetivos e informações transparentes.' },
              { icon: Users, title: 'Construa diversidade', text: 'Amplie o alcance da sua empresa com uma comunidade focada em mulheres na tecnologia.' },
            ].map((item) => (
              <article key={item.title} className="nisia-card p-6">
                <item.icon className="w-6 h-6 text-[#6B0F62]" />
                <h2 className="mt-5 text-lg font-extrabold">{item.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#57454F]">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function CompanyAuth() {
  const navigate = useNavigate();
  const location = useLocation();
  const isSignup = location.pathname === '/empresas/cadastro';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    navigate('/empresas/dashboard');
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#FAF6F0] text-[#251823]">
      <header className="w-full border-b border-[#1F1F1F]/25 bg-[#FAF6F0]">
        <div className="max-w-[1360px] mx-auto px-5 lg:px-12 py-4 flex items-center justify-between">
          <Link
            to="/"
            className="text-[24px] lg:text-[30px] font-extrabold tracking-[-0.07em] text-[#6B0F62] flex items-center gap-1.5"
          >
            <span aria-hidden="true">✳</span>
            <span>nísia</span>
          </Link>
          <Link
            to="/empresas"
            className="rounded-full border border-[#6B0F62] text-[#6B0F62] px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#F4E7F1] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-8 py-8">
        <div className="w-full max-w-[1220px] bg-[#FFFDFA] border border-[#1F1F1F] rounded-[24px] overflow-hidden grid grid-cols-1 lg:grid-cols-2">
          <section className="px-6 sm:px-12 lg:px-16 py-10 sm:py-14 flex flex-col justify-center">
            <form onSubmit={handleSubmit} className="w-full max-w-[400px] mx-auto space-y-5">
              <div className="space-y-1.5">
                <h1 className="text-[32px] sm:text-[40px] font-extrabold text-[#6B0F62] leading-[1.08] tracking-[-0.03em]">
                  {isSignup ? 'Cadastre sua empresa' : 'Entre na sua conta'}
                </h1>
                <p className="text-[13px] sm:text-[14px] text-[#57454F] leading-snug">
                  {isSignup ? 'Crie sua conta para publicar vagas e encontrar talentos.' : 'Acesse sua conta empresarial.'}
                </p>
              </div>
              {isSignup && (
                <label className="block space-y-1">
                  <span className="text-[12px] font-extrabold text-[#251823]">Nome da empresa</span>
                  <input className="nisia-input text-[13px]" value={name} onChange={(event) => setName(event.target.value)} placeholder="Lumina Tech" required />
                </label>
              )}
              <label className="block space-y-1">
                <span className="text-[12px] font-extrabold text-[#251823]">E-mail corporativo</span>
                <input className="nisia-input text-[13px]" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="rh@empresa.com" required />
              </label>
              <label className="block space-y-1">
                <span className="text-[12px] font-extrabold text-[#251823]">Senha</span>
                <input className="nisia-input text-[13px]" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isSignup ? 'Crie uma senha' : 'Sua senha'} minLength={8} required />
                {isSignup && <span className="block text-[11px] text-[#57454F] pt-0.5">Use pelo menos 8 caracteres.</span>}
              </label>
              <button type="submit" className="nisia-btn-primary w-full">
                {isSignup ? 'Criar conta empresarial' : 'Entrar'}
                <ChevronRight className="w-4 h-4" />
              </button>
              <p className="text-[12px] text-center text-[#57454F] pt-1">
                {isSignup ? 'Já tem uma conta?' : 'Ainda não tem conta?'}{' '}
                <Link to={isSignup ? '/empresas/entrar' : '/empresas/cadastro'} className="font-extrabold text-[#6B0F62] underline">
                  {isSignup ? 'Entrar' : 'Cadastrar empresa'}
                </Link>
              </p>
            </form>
          </section>

          <div className="hidden lg:flex border-l border-[#1F1F1F] bg-[#9CC322] min-h-[620px] overflow-hidden">
            <img
              src={isSignup ? '/hero-empresas1.svg' : '/hero-empresa2.svg'}
              alt={isSignup ? 'Ilustração de empresas encontrando talentos na nísia' : 'Ilustração de empresa acessando a nísia'}
              className="w-full h-full max-h-[620px] object-cover object-center block"
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export function CompanyDashboard() {
  return (
    <CompanyShell title="Visão geral" active="dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        {[
          { value: '248', label: 'Talentos encontrados', color: 'bg-[#F4E7F1]' },
          { value: '12', label: 'Visitas ao seu perfil', color: 'bg-[#EFF5D7]' },
          { value: '3', label: 'Vagas abertas', color: 'bg-[#FCEBD9]' },
        ].map((stat) => (
          <article key={stat.label} className={`${stat.color} border border-[#1F1F1F]/20 rounded-[16px] p-5`}>
            <p className="text-[34px] font-extrabold leading-none">{stat.value}</p>
            <p className="mt-2 text-xs font-bold text-[#57454F]">{stat.label}</p>
          </article>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.55fr_1fr] gap-5">
        <section className="nisia-card p-5" id="vagas">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-extrabold">Suas vagas</h2>
            <Link to="/empresas/vagas/nova" className="text-xs font-extrabold text-[#6B0F62] underline underline-offset-4">
              Nova vaga
            </Link>
          </div>
          <div className="space-y-3">
            {[
              ['Desenvolvedora Frontend Pleno', '24 candidaturas', 'Ativa'],
              ['Analista de Dados Júnior', '18 candidaturas', 'Ativa'],
              ['Product Designer Sênior', '9 candidaturas', 'Rascunho'],
            ].map(([title, count, status]) => (
              <div key={title} className="rounded-[14px] border border-[#DACECA] px-4 py-3.5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-[10px] bg-[#FAF6F0] flex items-center justify-center shrink-0">
                  <BriefcaseBusiness className="w-4 h-4 text-[#6B0F62]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold truncate">{title}</p>
                  <p className="text-[11px] text-[#57454F] mt-0.5">{count}</p>
                </div>
                <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${status === 'Ativa' ? 'bg-[#EFF5D7] text-[#354707]' : 'bg-[#F4E7F1] text-[#57454F]'}`}>
                  {status}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="nisia-card p-5">
          <h2 className="text-lg font-extrabold mb-4">Talentos compatíveis</h2>
          <div className="space-y-3">
            {TALENTS.slice(0, 3).map((talent) => (
              <Link key={talent.id} to={`/empresas/talentos/${talent.id}`} className="flex items-center gap-3 rounded-[12px] hover:bg-[#FAF6F0] p-2">
                <div className="w-10 h-10 rounded-full bg-[#F4E7F1] border border-[#DACECA] flex items-center justify-center text-xs font-extrabold text-[#6B0F62]">
                  {talent.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold truncate">{talent.name}</p>
                  <p className="text-[11px] text-[#57454F]">{talent.role}</p>
                </div>
                <span className="text-xs font-extrabold text-[#354707]">{talent.match}%</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </CompanyShell>
  );
}

export function CompanyTalents() {
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('Todas');
  const filtered = useMemo(() => TALENTS.filter((talent) => {
    const matchesSearch = `${talent.name} ${talent.role} ${talent.skills.join(' ')}`.toLowerCase().includes(search.toLowerCase());
    const matchesLevel = level === 'Todas' || talent.level === level;
    return matchesSearch && matchesLevel;
  }), [search, level]);

  return (
    <CompanyShell title="Encontrar talentos" active="talents">
      <section className="nisia-card p-4 mb-5">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#57454F]" />
            <input className="nisia-input pl-10" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cargo, habilidade ou nome..." />
          </div>
          <select className="nisia-input md:w-[190px]" value={level} onChange={(event) => setLevel(event.target.value)}>
            {['Todas', 'Pleno', 'Sênior'].map((option) => <option key={option}>{option}</option>)}
          </select>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((talent) => (
          <article key={talent.id} className="nisia-card p-5 flex flex-col">
            <div className="flex items-start justify-between">
              <div className="w-14 h-14 rounded-full bg-[#F4E7F1] border border-[#DACECA] flex items-center justify-center text-lg font-extrabold text-[#6B0F62]">
                {talent.initials}
              </div>
              <span className="rounded-full bg-[#EFF5D7] text-[#354707] border border-[#354707]/20 px-2.5 py-1 text-xs font-extrabold">
                {talent.match}% match
              </span>
            </div>
            <h2 className="mt-4 text-lg font-extrabold">{talent.name}</h2>
            <p className="text-sm font-bold text-[#57454F]">{talent.role} · {talent.level}</p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#57454F]">
              <MapPin className="w-3.5 h-3.5" /> {talent.location}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {talent.skills.slice(0, 3).map((skill) => (
                <span key={skill} className="rounded-full bg-[#FAF6F0] border border-[#DACECA] px-2.5 py-1 text-[11px] font-bold">
                  {skill}
                </span>
              ))}
            </div>
            <Link to={`/empresas/talentos/${talent.id}`} className="nisia-btn-secondary mt-5 w-full">
              Ver perfil
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </article>
        ))}
      </div>
    </CompanyShell>
  );
}

export function CompanyTalentProfile() {
  const { id } = useParams();
  const talent = TALENTS.find((item) => item.id === id) ?? TALENTS[0];

  return (
    <CompanyShell title="Perfil da candidata" active="talents">
      <Link to="/empresas/talentos" className="inline-flex items-center gap-2 text-xs font-extrabold mb-5 text-[#57454F]">
        <ArrowLeft className="w-4 h-4" /> Voltar aos talentos
      </Link>
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-5">
        <section className="nisia-card p-6">
          <div className="flex flex-col sm:flex-row gap-5 sm:items-center">
            <div className="w-20 h-20 rounded-full bg-[#F4E7F1] border border-[#1F1F1F] flex items-center justify-center text-2xl font-extrabold text-[#6B0F62]">
              {talent.initials}
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-extrabold">{talent.name}</h2>
              <p className="text-sm font-bold text-[#57454F]">{talent.role} · {talent.level}</p>
              <p className="mt-2 text-xs text-[#57454F] inline-flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {talent.location}</p>
            </div>
            <div className="rounded-[14px] bg-[#EFF5D7] border border-[#354707]/20 px-4 py-3 text-center">
              <p className="text-2xl font-extrabold text-[#354707]">{talent.match}%</p>
              <p className="text-[10px] font-extrabold uppercase">Compatibilidade</p>
            </div>
          </div>

          <div className="mt-7 border-t border-[#DACECA] pt-6">
            <h3 className="text-sm font-extrabold">Resumo profissional</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#57454F]">
              Profissional com {talent.experience} de experiência, foco em entregar produtos acessíveis, colaborativos e com impacto para pessoas e negócios.
            </p>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-extrabold">Competências</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {talent.skills.map((skill) => (
                <span key={skill} className="rounded-full bg-[#FAF6F0] border border-[#DACECA] px-3 py-1.5 text-xs font-bold">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </section>

        <aside className="space-y-4">
          <section className="nisia-card p-5">
            <h3 className="text-sm font-extrabold">Contato</h3>
            <Link
              to={`/empresas/talentos/${talent.id}/mensagem`}
              className="nisia-btn-primary w-full mt-4"
            >
              <Mail className="w-4 h-4" /> Iniciar conversa
            </Link>
            <button type="button" className="nisia-btn-secondary w-full mt-2">
              <Heart className="w-4 h-4" /> Salvar perfil
            </button>
          </section>
          <section className="rounded-[16px] bg-[#F4E7F1] border border-[#DACECA] p-5">
            <Sparkles className="w-5 h-5 text-[#6B0F62]" />
            <h3 className="mt-3 text-sm font-extrabold">Por que ela combina?</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#57454F]">
              Perfil alinhado à vaga por competências técnicas, senioridade e região de atuação.
            </p>
          </section>
        </aside>
      </div>
    </CompanyShell>
  );
}

export function CompanyTalentMessage() {
  const { id } = useParams();
  const talent = TALENTS.find((item) => item.id === id) ?? TALENTS[0];
  const [subject, setSubject] = useState(`Oportunidade na Lumina Tech para ${talent.name}`);
  const [message, setMessage] = useState(
    `Olá, ${talent.name.split(' ')[0]}!\n\nVimos seu perfil na nísia e gostaríamos de conversar sobre uma oportunidade na Lumina Tech.\n\nVocê teria disponibilidade para uma conversa?\n\nAtenciosamente,\nEquipe Lumina Tech`,
  );

  function handleSend(event: FormEvent) {
    event.preventDefault();
    const mailto = `mailto:${talent.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    window.location.href = mailto;
  }

  return (
    <CompanyShell title="Enviar mensagem" active="talents">
      <Link
        to={`/empresas/talentos/${talent.id}`}
        className="inline-flex items-center gap-2 text-xs font-extrabold mb-5 text-[#57454F]"
      >
        <ArrowLeft className="w-4 h-4" /> Voltar ao perfil
      </Link>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-5">
        <form onSubmit={handleSend} className="nisia-card p-5 sm:p-6 space-y-5">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#57454F]">Nova mensagem</p>
            <h2 className="mt-1 text-xl font-extrabold">Contato com {talent.name}</h2>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-extrabold">Para</span>
            <input className="nisia-input" value={talent.email} readOnly />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-extrabold">Assunto</span>
            <input
              className="nisia-input"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              required
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-extrabold">Mensagem</span>
            <textarea
              className="nisia-input min-h-64 resize-y"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              required
            />
          </label>

          <button type="submit" className="nisia-btn-primary w-full sm:w-auto">
            <Send className="w-4 h-4" /> Abrir no meu e-mail
          </button>
        </form>

        <aside className="nisia-card p-5 h-fit">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#F4E7F1] border border-[#DACECA] flex items-center justify-center text-sm font-extrabold text-[#6B0F62]">
              {talent.initials}
            </div>
            <div>
              <p className="text-sm font-extrabold">{talent.name}</p>
              <p className="text-xs text-[#57454F]">{talent.role}</p>
            </div>
          </div>
          <div className="mt-4 border-t border-[#DACECA] pt-4">
            <p className="text-xs leading-relaxed text-[#57454F]">
              A mensagem será aberta no aplicativo de e-mail configurado no seu dispositivo.
            </p>
          </div>
        </aside>
      </div>
    </CompanyShell>
  );
}

export function CompanyJobEditor() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [title, setTitle] = useState(id ? 'Desenvolvedora Frontend Pleno' : '');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
  }

  function publish() {
    setSubmitted(true);
  }

  return (
    <CompanyShell title={id ? 'Editar vaga' : 'Criar nova vaga'} active="jobs">
      {submitted && (
        <div className="mb-5 rounded-[14px] border border-[#354707]/30 bg-[#EFF5D7] px-4 py-3 flex items-center gap-2 text-sm font-bold text-[#354707]">
          <Check className="w-4 h-4" /> Vaga publicada com sucesso.
        </div>
      )}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-5">
        <section className="nisia-card p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-lg font-extrabold">Informações da vaga</h2>
            <p className="mt-1 text-xs text-[#57454F]">Dê detalhes claros para atrair candidatas alinhadas.</p>
          </div>
          <label className="block space-y-1.5">
            <span className="text-xs font-extrabold">Título da vaga</span>
            <input className="nisia-input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Ex.: Desenvolvedora Frontend Pleno" required />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-extrabold">Área</span>
              <select className="nisia-input"><option>Engenharia de Software</option><option>Dados</option><option>Produto e Design</option></select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-extrabold">Senioridade</span>
              <select className="nisia-input"><option>Pleno</option><option>Júnior</option><option>Sênior</option></select>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-extrabold">Modelo</span>
              <select className="nisia-input"><option>Remoto</option><option>Híbrido</option><option>Presencial</option></select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-extrabold">Cidade</span>
              <input className="nisia-input" placeholder="São Paulo" />
            </label>
          </div>
          <label className="block space-y-1.5">
            <span className="text-xs font-extrabold">Descrição da vaga</span>
            <textarea className="nisia-input min-h-36 resize-y" placeholder="Conte sobre o desafio, responsabilidades e benefícios..." />
          </label>
        </section>

        <aside className="space-y-4">
          <section className="nisia-card p-5">
            <h2 className="text-sm font-extrabold">Prévia</h2>
            <div className="mt-4 border-t border-[#DACECA] pt-4">
              <p className="text-lg font-extrabold">{title || 'Título da vaga'}</p>
              <p className="mt-1 text-xs text-[#57454F]">Lumina Tech · Remoto</p>
              <span className="inline-block mt-3 rounded-full bg-[#EFF5D7] px-2.5 py-1 text-[10px] font-extrabold text-[#354707]">Pleno</span>
            </div>
          </section>
          <button type="button" onClick={publish} className="nisia-btn-primary w-full">
            Publicar vaga <ArrowUpRight className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => navigate('/empresas/dashboard')} className="nisia-btn-secondary w-full">
            Salvar rascunho
          </button>
        </aside>
      </form>
    </CompanyShell>
  );
}
