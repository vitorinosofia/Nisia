import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function Home() {
  return (
    <div className="space-y-12 sm:space-y-16">
      <section className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] bg-[#FAF6F0] border-b-[1.5px] border-[#1F1F1F]">
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 px-5 sm:px-10 lg:pl-14 lg:pr-10 py-12 lg:py-20 flex flex-col justify-center">
          <h1 className="font-slackey font-normal text-3xl sm:text-4xl xl:text-[42px] uppercase leading-[1.14] tracking-wide text-[#6B0F62]">
            CARREIRA FEITA
            <br />
            POR E PARA <span className="text-[#F47B20]">MULHERES</span>
          </h1>

          <p className="text-xs sm:text-sm text-[#1F1F1F]/80 mt-4 max-w-sm leading-relaxed">
            Descubra o que falta no seu currículo para conquistar uma vaga ou subir de nível — e receba um plano de estudos para chegar lá.
          </p>
        </div>

        <div className="lg:col-span-6 lg:border-l-[1.5px] border-t-[1.5px] lg:border-t-0 border-[#1F1F1F] bg-[#9CC322] flex">
          <img
            src="/hero-editorial.svg"
            alt="Ilustração editorial da nísia com mulher em fundo verde-limão, asterisco em laranja e seta em rosa"
            className="w-full h-full min-h-[280px] lg:min-h-[430px] object-cover block"
          />
        </div>
      </div>
    </section>
      {/* Seção central */}
      <section className="text-center max-w-xl mx-auto px-2">
        <h2 className="text-2xl sm:text-4xl font-extrabold text-[#6B0F62] leading-[1.12]">
          Construindo o futuro do mercado de trabalho
        </h2>

        <p className="text-xs sm:text-sm text-[#1F1F1F]/80 mt-3.5 leading-relaxed">
          As mulheres ainda enfrentam{' '}
          <span className="bg-[#F78AD0] text-[#1F1F1F] px-1 py-0.5 font-semibold rounded-[2px]">
            barreiras
          </span>{' '}
          para entrar no mercado de trabalho, como a desigualdade de oportunidades, o preconceito e a falta de acesso à qualificação.{' '}
          <span className="bg-[#9CC322] text-[#1F1F1F] px-1 py-0.5 font-semibold rounded-[2px]">
            Nosso objetivo
          </span>{' '}
          é tornar esse caminho mais acessível, conectando mulheres a oportunidades e incentivando seu desenvolvimento profissional.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <Link
            to="/analise"
            className="nisia-btn-primary text-xs px-4 py-2 inline-flex items-center gap-1"
          >
            <span>Analisar meu currículo</span>
            <span>↗</span>
          </Link>
          <Link
            to="/trilhas"
            className="nisia-btn-secondary text-xs px-4 py-2 inline-flex items-center gap-1"
          >
            <span>Explorar trilhas</span>
            <span>↗</span>
          </Link>
        </div>
      </section>

      {/* Faixa rosa ocupando 100% da largura da tela */}
      <section className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] bg-[#F78AD0] border-y-[1.5px] border-[#1F1F1F] px-4 py-5 sm:px-6 sm:py-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-5">
          <Link
            to="/cursos"
            className="bg-[#FAF6F0] border-[1.5px] border-[#1F1F1F] rounded-full py-2.5 px-5 text-center text-xs sm:text-sm font-bold hover:bg-white transition-colors"
          >
            Cursos
          </Link>
          <Link
            to="/vagas"
            className="bg-[#FAF6F0] border-[1.5px] border-[#1F1F1F] rounded-full py-2.5 px-5 text-center text-xs sm:text-sm font-bold hover:bg-white transition-colors"
          >
            Vaga de trabalho
          </Link>
          <Link
            to="/curriculo/montar"
            className="bg-[#FAF6F0] border-[1.5px] border-[#1F1F1F] rounded-full py-2.5 px-5 text-center text-xs sm:text-sm font-bold hover:bg-white transition-colors"
          >
            Criação de currículos
          </Link>
        </div>
      </section>

      {/* Da vaga ao plano de ação */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
        <div className="lg:col-span-5 space-y-2">
          <span
            className="font-slackey font-normal text-3xl sm:text-4xl text-[#9CC322] block leading-none"
            aria-hidden="true"
          >
            ✳
          </span>
          <h3 className="text-2xl sm:text-4xl font-extrabold text-[#6B0F62] leading-[1.1]">
            Da vaga ao plano de ação
          </h3>
        </div>

        <div className="lg:col-span-7 bg-[#F78AD0] border-[1.5px] border-[#1F1F1F] rounded-2xl p-4 sm:p-6 divide-y divide-[#1F1F1F]/30">
          <Link
            to="/analise"
            className="py-3 first:pt-0 flex items-center justify-between gap-4 group"
          >
            <div>
              <h4 className="font-extrabold text-sm text-[#1F1F1F] group-hover:underline">
                Enviar currículo
              </h4>
              <p className="text-xs text-[#1F1F1F]/80 mt-0.5">
                Envie seu PDF ou informe o link do LinkedIn para usar sua experiência como ponto de partida.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 shrink-0 text-[#1F1F1F]" />
          </Link>

          <Link
            to="/analise"
            className="py-3 flex items-center justify-between gap-4 group"
          >
            <div>
              <h4 className="font-extrabold text-sm text-[#1F1F1F] group-hover:underline">
                Colar vaga
              </h4>
              <p className="text-xs text-[#1F1F1F]/80 mt-0.5">
                Adicione a descrição da oportunidade que você quer conquistar.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 shrink-0 text-[#1F1F1F]" />
          </Link>

          <Link
            to="/resultado"
            className="py-3 last:pb-0 flex items-center justify-between gap-4 group"
          >
            <div>
              <h4 className="font-extrabold text-sm text-[#1F1F1F] group-hover:underline">
                Receber análise
              </h4>
              <p className="text-xs text-[#1F1F1F]/80 mt-0.5">
                Veja o que já tem e siga um passo a passo de estudos para desenvolver o que falta.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 shrink-0 text-[#1F1F1F]" />
          </Link>
        </div>
      </section>

      {/* Banner verde-limão inferior */}
      <section className="bg-[#9CC322] border-[1.5px] border-[#1F1F1F] rounded-2xl px-4 py-5 sm:px-6 sm:py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#1F1F1F]/80">
            O próximo passo é seu
          </p>
          <h3 className="text-xl sm:text-3xl font-extrabold text-[#6B0F62] mt-0.5 leading-tight">
            Que tal começar pelo seu currículo?
          </h3>
        </div>
        <Link
          to="/analise"
          className="nisia-btn-primary text-xs px-4 py-2.5 shrink-0 inline-flex items-center gap-1"
        >
          <span>Fazer minha análise</span>
          <span>↗</span>
        </Link>
      </section>
    </div>
  );
}