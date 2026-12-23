import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function Home() {
  return (
    <div className="space-y-12 sm:space-y-16">
      <section className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] bg-[#FAF6F0]">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 px-5 sm:px-10 lg:pl-14 lg:pr-10 py-12 lg:py-20 flex flex-col justify-center">
            <h1 className="font-sans italic font-[800] text-[32px] sm:text-[42px] lg:text-[50px] uppercase leading-[1.14] tracking-wide text-[#6B0F62]">
              CARREIRA FEITA
              <br />
              POR E PARA <span className="text-[#F47B20]">MULHERES</span>
            </h1>

            <p className="text-[13px] sm:text-[14px] text-[#1F1F1F]/80 mt-4 max-w-sm leading-relaxed">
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
      <section className="text-center max-w-xl mx-auto px-6">
       <h2 className="text-[28px] sm:text-[40px] lg:text-[50px] font-sans font-[700] text-[#6B0F62] leading-[1]">
  Construindo o futuro
  <br />
  <span className="whitespace-nowrap">do mercado de trabalho</span>
</h2>

        <p className="text-[13px] sm:text-[14px] text-[#1F1F1F] mt-3.5 leading-relaxed">
          As  <span className="bg-[#F78AD0] text-[#1F1F1F] px-1 py-0.5 font-semibold rounded-[2px]">
           mulheres
          </span>{' '}ainda enfrentam{' '}
          <span className="bg-[#9CC322] text-[#1F1F1F] px-1 py-0.5 font-semibold rounded-[2px]">
            barreiras
          </span>{' '}
          para entrar no mercado de trabalho, como a desigualdade de oportunidades, o preconceito e a falta de acesso à qualificação.{' '}
          <span className="bg-[#F47B20] text-[#1F1F1F] px-1 py-0.5 font-semibold rounded-[2px]">
            Nosso objetivo
          </span>{' '}
          é tornar esse caminho mais  <span className="bg-[#F78AD0] text-[#1F1F1F] px-1 py-0.5 font-semibold rounded-[2px]">
            acessível,
          </span>{' '} conectando mulheres a oportunidades e incentivando seu desenvolvimento profissional.
        </p>
<div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full max-w-md sm:max-w-none mx-auto">
  <Link
    to="/analise"
    className="nisia-btn-primary w-full sm:w-auto sm:min-w-[210px] justify-center"
  >
    <span>Analisar meu currículo</span>
    <span>↗</span>
  </Link>

  <Link
    to="/trilhas"
    className="nisia-btn-secondary w-full sm:w-auto sm:min-w-[210px] justify-center"
  >
    <span>Explorar trilhas</span>
    <span>↗</span>
  </Link>
</div>
      </section>

      {/* Faixa rosa ocupando 100% da largura da tela */}
    <section className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] bg-[#F78AD0] px-6 py-10 sm:px-10 sm:py-14">
  {/* Imagem do asterisco cruzando a borda inferior esquerda da faixa rosa */}
  <img
  src="/asterisco-verde.svg"
  alt=""
  aria-hidden="true"
  className="pointer-events-none select-none w-[95px] sm:w-[130px] h-auto absolute -left-5 sm:-left-6 -bottom-16 sm:-bottom-30 z-10"
/>
  <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
    <Link
      to="/cursos"
      className="font-slackey font-normal bg-white border-[1.5px] border-[#1F1F1F] rounded-2xl py-4 sm:py-5 px-6 text-center text-[15px] sm:text-[18px] text-[#1F1F1F] hover:bg-[#FAF6F0] transition-colors flex items-center justify-center"
    >
      Cursos
    </Link>
    <Link
      to="/vagas"
      className="font-slackey font-normal bg-white border-[1.5px] border-[#1F1F1F] rounded-2xl py-4 sm:py-5 px-6 text-center text-[15px] sm:text-[18px] text-[#1F1F1F] hover:bg-[#FAF6F0] transition-colors flex items-center justify-center"
    >
      Vaga de trabalho
    </Link>
    <Link
      to="/curriculo/montar"
      className="font-slackey font-normal bg-white border-[1.5px] border-[#1F1F1F] rounded-2xl py-4 sm:py-5 px-6 text-center text-[15px] sm:text-[18px] text-[#1F1F1F] hover:bg-[#FAF6F0] transition-colors flex items-center justify-center"
    >
      Criação de currículos
    </Link>
  </div>
</section>

      {/* Da vaga ao plano de ação */}
 <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
  <div className="lg:col-span-5 space-y-3">
    
    <h3 className="text-3xl sm:text-5xl font-extrabold text-[#6B0F62] leading-[1.06] tracking-[-0.03em]">
      Da vaga ao
      <br />
      plano de ação
    </h3>
  </div>

  <div className="lg:col-span-7 bg-[#F78AD0] rounded-[28px] px-7 py-8 sm:px-10 sm:py-10 divide-y divide-[#1F1F1F]/35">
    <Link
      to="/analise"
      className="pb-6 first:pt-0 flex items-center justify-between gap-6 group"
    >
      <div>
        <h4 className="font-extrabold text-base sm:text-lg text-[#1F1F1F] group-hover:underline">
          Enviar currículo
        </h4>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/80 mt-1 max-w-md leading-relaxed">
          Envie seu PDF ou informe o link do LinkedIn para usar sua experiência como ponto de partida.
        </p>
      </div>
      <ArrowRight className="w-5 h-5 shrink-0 text-[#1F1F1F]" />
    </Link>

    <Link
      to="/analise"
      className="py-6 flex items-center justify-between gap-6 group"
    >
      <div>
        <h4 className="font-extrabold text-base sm:text-lg text-[#1F1F1F] group-hover:underline">
          Colar vaga
        </h4>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/80 mt-1 max-w-md leading-relaxed">
          Adicione a descrição da oportunidade que você quer conquistar.
        </p>
      </div>
      <ArrowRight className="w-5 h-5 shrink-0 text-[#1F1F1F]" />
    </Link>

    <Link
      to="/resultado"
      className="pt-6 last:pb-0 flex items-center justify-between gap-6 group"
    >
      <div>
        <h4 className="font-extrabold text-base sm:text-lg text-[#1F1F1F] group-hover:underline">
          Receber análise
        </h4>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/80 mt-1 max-w-md leading-relaxed">
          Veja o que já tem e siga um passo a passo de estudos para desenvolver o que falta.
        </p>
      </div>
      <ArrowRight className="w-5 h-5 shrink-0 text-[#1F1F1F]" />
    </Link>
  </div>
</section>

      {/* Banner verde-limão inferior */}
      <section className="bg-[#9CC322] border-[1.5px] border-[#1F1F1F] rounded-2xl px-4 py-5 sm:px-6 sm:py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#1F1F1F]/80">
            O próximo passo é seu
          </p>
          <h3 className="text-[20px] sm:text-[26px] lg:text-[30px] font-extrabold text-[#6B0F62] mt-0.5 leading-tight">
            Que tal começar pelo seu currículo?
          </h3>
        </div>
        <Link
          to="/analise"
          className="nisia-btn-primary text-[12px] px-4 py-2.5 shrink-0 inline-flex items-center gap-1"
        >
          <span>Fazer minha análise</span>
          <span>↗</span>
        </Link>
      </section>
    </div>
  );
}