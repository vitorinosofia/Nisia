import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart, Search, ShieldCheck, Users } from 'lucide-react';
import { COMPANY_FOCUS_PLUM } from '../../components/CompanyShell';

export function CompanyHome() {
  const [avatarError, setAvatarError] = useState(false);

  const capabilities = [
    {
      code: '01',
      headerBg: 'bg-[#F47B20]',
      icon: Search,
      title: 'Encontre com contexto',
      text: 'Pesquise por competências, senioridade, localização e objetivos de carreira.',
    },
    {
      code: '02',
      headerBg: 'bg-[#9CC322]',
      icon: ShieldCheck,
      title: 'Contrate com clareza',
      text: 'Vagas estruturadas, critérios objetivos e informações transparentes.',
    },
    {
      code: '03',
      headerBg: 'bg-[#F78AD0]',
      icon: Users,
      title: 'Construa diversidade',
      text: 'Amplie o alcance da sua empresa com uma comunidade focada em mulheres na tecnologia.',
    },
  ] as const;

  return (
    <div className="space-y-12 sm:space-y-16">
      <section
        aria-labelledby="company-hero-title"
        className="w-screen relative left-1/2 -ml-[50vw] grid grid-cols-1 lg:grid-cols-12 border-b border-[#1F1F1F]"
      >
        <div className="lg:col-span-7 px-5 sm:px-10 lg:px-16 py-12 lg:py-20 flex flex-col justify-center">
          <div className="self-start">
            <span className="inline-block rounded-[4px] bg-[#F47B20] px-2.5 py-1 text-xs font-extrabold uppercase tracking-[0.12em] text-[#1F1F1F]">
              Nísia para empresas
            </span>
          </div>

          <h1
            id="company-hero-title"
            className="mt-4 max-w-3xl font-extrabold text-[42px] sm:text-[58px] lg:text-[72px] leading-[0.98] tracking-[-0.055em] text-[#6B0F62]"
          >
            <span className="text-[#9CC322]">Talentos extraordinários</span>{' '}
            começam com{' '}
            <span className="text-[#9CC322]">oportunidades reais.</span>
          </h1>
        </div>

        <div className="lg:col-span-5 bg-[#9CC322] min-h-[340px] lg:min-h-[520px] lg:border-l border-[#1F1F1F] flex items-center justify-center p-8 overflow-hidden">
          <div className="relative w-full max-w-[390px] aspect-[4/5]">
            <div
              className="absolute inset-5 rotate-3 rounded-[28px] border border-[#1F1F1F] bg-[#F78AD0]"
              aria-hidden="true"
            />
            <div className="nisia-badge-swing relative h-full rounded-[28px] border border-[#1F1F1F] bg-[#FFFDFA] p-6 flex flex-col">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#6B0F62]">Talento em destaque</span>
                <Heart className="w-5 h-5 fill-[#F78AD0] text-[#1F1F1F]" aria-hidden="true" />
              </div>

              <div className="mt-8 w-24 h-24 rounded-full bg-[#F4E7F1] border border-[#1F1F1F] overflow-hidden flex items-center justify-center text-3xl font-extrabold text-[#6B0F62] shrink-0">
                {!avatarError ? (
                  <img
                    src="/retrato.svg"
                    alt="Foto de Ana Silva"
                    onError={() => setAvatarError(true)}
                    className="w-full h-full object-cover object-center block"
                  />
                ) : (
                  <span aria-label="Iniciais de Ana Silva">AS</span>
                )}
              </div>

              <h2 className="mt-5 text-2xl font-extrabold text-[#251823]">Ana Silva</h2>
              <p className="text-sm font-bold text-[#57454F]">Frontend · Pleno</p>

              <ul className="mt-5 flex flex-wrap gap-2" aria-label="Habilidades de Ana Silva">
                {['React', 'TypeScript', 'A11y'].map((skill) => (
                  <li
                    key={skill}
                    className="rounded-full border border-[#DACECA] bg-[#FAF6F0] px-3 py-1 text-xs font-bold text-[#251823]"
                  >
                    {skill}
                  </li>
                ))}
              </ul>

              <div className="mt-auto rounded-[14px] bg-[#EFF5D7] border border-[#9CC322] p-3 text-xs font-extrabold text-[#251823]">
                96% compatível com sua vaga
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="company-capabilities-title" className="pb-12">
        <div className="w-screen relative left-1/2 -ml-[50vw] border-b border-[#1F1F1F] px-4 sm:px-6 pt-4 pb-16 sm:pb-20 mb-14 sm:mb-16">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-base sm:text-[19px] leading-[1.95] text-[#251823]">
              Conheça{' '}
              <span className="bg-[#F78AD0] text-[#1F1F1F] px-2 py-0.5 mx-0.5 font-semibold rounded-[4px] box-decoration-clone">
                mulheres preparadas
              </span>{' '}
              para tecnologia, descubra potenciais além dos currículos e construa{' '}
              <span className="bg-[#9CC322] text-[#1F1F1F] px-2 py-0.5 mx-0.5 font-semibold rounded-[4px] box-decoration-clone">
                equipes diversas
              </span>{' '}
              com processos{' '}
              <span className="bg-[#F47B20] text-[#1F1F1F] px-2 py-0.5 mx-0.5 font-semibold rounded-[4px] box-decoration-clone">
                mais transparentes.
              </span>
            </p>

            <div className="mt-9 sm:mt-11 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 w-full max-w-md sm:max-w-none mx-auto">
              <Link
                to="/empresas/cadastro"
                className={`nisia-btn-primary w-full sm:w-auto sm:min-w-[230px] justify-center ${COMPANY_FOCUS_PLUM}`}
              >
                <span>Cadastrar minha empresa</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link
                to="/empresas/entrar"
                className={`nisia-btn-secondary w-full sm:w-auto sm:min-w-[230px] justify-center ${COMPANY_FOCUS_PLUM}`}
              >
                Já tenho conta
              </Link>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <h2 id="company-capabilities-title" className="sr-only">
            O que você pode fazer na Nísia para empresas
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {capabilities.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="flex flex-col overflow-hidden rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA]"
                >
                  <div
                    className={`${item.headerBg} flex items-center justify-between gap-3 border-b border-[#1F1F1F] px-5 py-4`}
                  >
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1F1F1F]">
                      Recurso / {item.code}
                    </span>
                    <span className="w-9 h-9 shrink-0 rounded-full bg-[#FFFDFA] border border-[#1F1F1F] inline-flex items-center justify-center">
                      <Icon className="w-4 h-4 text-[#1F1F1F]" aria-hidden="true" />
                    </span>
                  </div>

                  <div className="flex-1 p-6">
                    <h3 className="text-lg font-extrabold text-[#251823]">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#57454F]">{item.text}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}