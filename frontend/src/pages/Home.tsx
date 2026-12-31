import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B0F62]';

export function Home() {
  return (
    <div className="space-y-12 sm:space-y-16">
      {/* Hero: centralizado no mobile; alinhado à base da imagem no desktop */}
      <section
        aria-labelledby="hero-heading"
        className="nisia-fade-up w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] bg-[#FAF6F0]"
      >
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 items-stretch lg:items-end">
          <div className="lg:col-span-6 px-6 sm:px-10 lg:pl-14 lg:pr-10 py-10 sm:py-12 lg:pb-12 flex flex-col items-center text-center justify-center lg:items-start lg:text-left lg:justify-end min-w-0">
            <h1
              id="hero-heading"
              className="font-sans font-[800] text-[32px] sm:text-[42px] lg:text-[50px] uppercase leading-[1.04] tracking-[-0.03em] text-[#6B0F62]"
            >
              CARREIRA FEITA
              <br />
              POR E PARA <span className="text-[#F47B20]">MULHERES</span>
            </h1>
          </div>

          <div className="lg:col-span-6 lg:border-l-[1.5px] border-t-[1.5px] lg:border-t-0 border-[#1F1F1F] bg-[#9CC322] flex self-stretch min-w-0">
            <img
              src="/hero-inicio.svg"
              alt="Ilustração editorial da nísia com mulher em fundo verde-limão, asterisco em laranja e seta em rosa"
              className="w-full h-full min-h-[280px] lg:min-h-[430px] object-cover object-bottom block"
            />
          </div>
        </div>
      </section>

      {/* Seção central */}
      <section
        aria-labelledby="central-heading"
        className="nisia-fade-up text-center max-w-xl mx-auto px-6"
        style={{ animationDelay: '90ms' }}
      >
        <h2
          id="central-heading"
          className="text-[28px] sm:text-[40px] lg:text-[50px] font-sans font-[700] text-[#6B0F62] leading-[1.05]"
        >
          Construindo o futuro
          <br />
          <span className="whitespace-nowrap">do mercado de trabalho</span>
        </h2>

        <p className="text-[13px] sm:text-[14px] text-[#251823] mt-3.5 leading-relaxed">
          As{' '}
          <span className="bg-[#F78AD0] text-[#1F1F1F] px-1 py-0.5 font-semibold rounded-[2px]">
            mulheres
          </span>{' '}
          ainda enfrentam{' '}
          <span className="bg-[#9CC322] text-[#1F1F1F] px-1 py-0.5 font-semibold rounded-[2px]">
            barreiras
          </span>{' '}
          para entrar no mercado de trabalho, como a desigualdade de oportunidades, o preconceito e a falta de acesso à qualificação.{' '}
          <span className="bg-[#F47B20] text-[#1F1F1F] px-1 py-0.5 font-semibold rounded-[2px]">
            Nosso objetivo
          </span>{' '}
          é tornar esse caminho mais{' '}
          <span className="bg-[#F78AD0] text-[#1F1F1F] px-1 py-0.5 font-semibold rounded-[2px]">
            acessível,
          </span>{' '}
          conectando mulheres a oportunidades e incentivando seu desenvolvimento profissional.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full max-w-md sm:max-w-none mx-auto">
          <Link
            to="/analise"
            className={`nisia-btn-primary w-full sm:w-auto sm:min-w-[210px] justify-center group transition-transform duration-200 hover:-translate-y-0.5 ${FOCUS_RING}`}
          >
            <span>Analisar meu currículo</span>
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            >
              ↗
            </span>
          </Link>

          <Link
            to="/trilhas"
            className={`nisia-btn-secondary w-full sm:w-auto sm:min-w-[210px] justify-center group transition-transform duration-200 hover:-translate-y-0.5 ${FOCUS_RING}`}
          >
            <span>Explorar trilhas</span>
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            >
              ↗
            </span>
          </Link>
        </div>
      </section>

      {/* Faixa rosa ocupando 100% da largura da tela */}
      <section
        aria-label="Atalhos principais"
        className="nisia-fade-up w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] bg-[#F78AD0] px-6 py-10 sm:px-10 sm:py-14"
        style={{ animationDelay: '160ms' }}
      >
        <img
          src="/asterisco.svg"
          alt=""
          aria-hidden="true"
          className="nisia-asterisk-spin origin-center aspect-square object-contain pointer-events-none select-none w-[95px] sm:w-[130px] absolute -left-5 sm:-left-6 bottom-0 translate-y-[58%] z-10"
        />

        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          <Link
            to="/cursos"
            className={`nisia-fade-up font-slackey font-normal bg-white border-[1.5px] border-[#1F1F1F] rounded-2xl py-4 sm:py-5 px-6 text-center text-[15px] sm:text-[18px] text-[#1F1F1F] hover:bg-[#FAF6F0] hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center ${FOCUS_RING}`}
          >
            Cursos
          </Link>
          <Link
            to="/vagas"
            className={`nisia-fade-up font-slackey font-normal bg-white border-[1.5px] border-[#1F1F1F] rounded-2xl py-4 sm:py-5 px-6 text-center text-[15px] sm:text-[18px] text-[#1F1F1F] hover:bg-[#FAF6F0] hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center ${FOCUS_RING}`}
          >
            Vaga de trabalho
          </Link>
          <Link
            to="/curriculo/montar"
            className={`nisia-fade-up font-slackey font-normal bg-white border-[1.5px] border-[#1F1F1F] rounded-2xl py-4 sm:py-5 px-6 text-center text-[15px] sm:text-[18px] text-[#1F1F1F] hover:bg-[#FAF6F0] hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center ${FOCUS_RING}`}
          >
            Criação de currículos
          </Link>
        </div>
      </section>

      {/* Da vaga ao plano de ação */}
      <section
        aria-labelledby="roadmap-heading"
        className="nisia-fade-up grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
        style={{ animationDelay: '220ms' }}
      >
        <div className="lg:col-span-5 space-y-3 min-w-0 text-center lg:text-left">
          <h2
            id="roadmap-heading"
            className="text-3xl sm:text-5xl font-extrabold text-[#6B0F62] leading-[1.06] tracking-[-0.03em]"
          >
            Da vaga ao
            <br />
            plano de ação
          </h2>
        </div>

        <div className="lg:col-span-7 bg-[#F78AD0] rounded-[28px] px-7 py-8 sm:px-10 sm:py-10 divide-y divide-[#1F1F1F]/35 min-w-0">
          <Link
            to="/analise"
            className={`pb-6 first:pt-0 flex items-center justify-between gap-6 group ${FOCUS_RING} rounded-xl`}
          >
            <div className="min-w-0">
              <h3 className="font-extrabold text-base sm:text-lg text-[#1F1F1F] group-hover:underline">
                Enviar currículo
              </h3>
              <p className="text-xs sm:text-sm text-[#1F1F1F]/85 mt-1 max-w-md leading-relaxed">
                Envie seu PDF ou informe o link do LinkedIn para usar sua experiência como ponto de partida.
              </p>
            </div>
            <ArrowRight
              aria-hidden="true"
              className="w-5 h-5 shrink-0 text-[#1F1F1F] transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>

          <Link
            to="/analise"
            className={`py-6 flex items-center justify-between gap-6 group ${FOCUS_RING} rounded-xl`}
          >
            <div className="min-w-0">
              <h3 className="font-extrabold text-base sm:text-lg text-[#1F1F1F] group-hover:underline">
                Colar vaga
              </h3>
              <p className="text-xs sm:text-sm text-[#1F1F1F]/85 mt-1 max-w-md leading-relaxed">
                Adicione a descrição da oportunidade que você quer conquistar.
              </p>
            </div>
            <ArrowRight
              aria-hidden="true"
              className="w-5 h-5 shrink-0 text-[#1F1F1F] transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>

          <Link
            to="/resultado"
            className={`pt-6 last:pb-0 flex items-center justify-between gap-6 group ${FOCUS_RING} rounded-xl`}
          >
            <div className="min-w-0">
              <h3 className="font-extrabold text-base sm:text-lg text-[#1F1F1F] group-hover:underline">
                Receber análise
              </h3>
              <p className="text-xs sm:text-sm text-[#1F1F1F]/85 mt-1 max-w-md leading-relaxed">
                Veja o que já tem e siga um passo a passo de estudos para desenvolver o que falta.
              </p>
            </div>
            <ArrowRight
              aria-hidden="true"
              className="w-5 h-5 shrink-0 text-[#1F1F1F] transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>
        </div>
      </section>

      {/* Banner verde-limão inferior */}
      <section
        aria-labelledby="cta-banner-heading"
        className="nisia-fade-up bg-[#9CC322] border-[1.5px] border-[#1F1F1F] rounded-2xl px-4 py-5 sm:px-6 sm:py-6 flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left justify-between gap-4"
        style={{ animationDelay: '280ms' }}
      >
        <div className="min-w-0">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#1F1F1F]/85">
            O próximo passo é seu
          </p>
          <h2
            id="cta-banner-heading"
            className="text-[20px] sm:text-[26px] lg:text-[30px] font-extrabold text-[#6B0F62] mt-0.5 leading-tight"
          >
            Que tal começar pelo seu currículo?
          </h2>
        </div>
        <Link
          to="/analise"
          className={`nisia-btn-primary text-[12px] px-4 py-2.5 shrink-0 inline-flex items-center gap-1 group transition-transform duration-200 hover:-translate-y-0.5 ${FOCUS_RING}`}
        >
          <span>Fazer minha análise</span>
          <span
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          >
            ↗
          </span>
        </Link>
      </section>
    </div>
  );
}