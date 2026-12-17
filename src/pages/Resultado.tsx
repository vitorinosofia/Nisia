import { Link, useLocation } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';

export function Resultado() {
  const { state } = useLocation() as { state?: { resumeText?: string; jobDescription?: string } };

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        eyebrow="Análise / Resultado"
        title="Seu resultado de compatibilidade"
        subtitle="Veja o resumo do cruzamento e siga para os cursos ou nova análise."
      />

      <div className="bg-[#3B0B36] text-white border-[1.5px] border-[#1F1F1F] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-6">
        <div className="bg-[#9CC322] text-[#1F1F1F] border-[1.5px] border-[#1F1F1F] rounded-2xl px-5 py-4 text-center shrink-0">
          <span className="text-3xl sm:text-4xl font-black block">75%</span>
          <span className="text-[11px] font-bold uppercase">Compatibilidade</span>
        </div>

        <div>
          <h2 className="text-lg sm:text-xl font-extrabold">Base pronta para análise</h2>
          <p className="text-xs sm:text-sm text-white/85 mt-1">
            Esta tela exibe o resultado do currículo comparado à vaga, sem inventar experiências.
          </p>
          {state?.resumeText && (
            <p className="text-xs text-white/70 mt-2 line-clamp-2">
              Currículo informado: {state.resumeText}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Link to="/analise" className="nisia-btn-secondary text-xs px-5 py-2.5 text-center">
          Fazer nova análise ↗
        </Link>
        <Link to="/cursos" className="nisia-btn-primary text-xs px-5 py-2.5 text-center">
          Ver cursos ↗
        </Link>
      </div>
    </div>
  );
}