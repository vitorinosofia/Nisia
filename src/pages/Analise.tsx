import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';

export function Analise() {
  const navigate = useNavigate();
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [consent, setConsent] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!consent) return;
    navigate('/resultado', { state: { resumeText, jobDescription } });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PageHeader
        eyebrow="Área logada / Análise"
        title="Análise de compatibilidade"
        subtitle="Compare seu currículo com uma vaga para entender seus pontos fortes e o que vale desenvolver."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
        <div className="nisia-card p-5 sm:p-6">
          <span className="inline-block bg-[#F78AD0] border border-[#1F1F1F] rounded-full px-3 py-0.5 text-xs font-bold">
            01 · Seu currículo
          </span>
          <p className="text-xs text-[#1F1F1F]/70 mt-3 mb-2">
            Cole ou digite o texto do seu currículo para comparar com a vaga.
          </p>
          <textarea
            rows={7}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Ex.: Experiência com atendimento ao cliente, organização de documentos e planilhas..."
            className="w-full p-3 text-sm border border-[#1F1F1F]/30 rounded-xl focus:outline-none focus:border-[#6B0F62]"
          />
        </div>

        <div className="nisia-card p-5 sm:p-6">
          <span className="inline-block bg-[#9CC322] border border-[#1F1F1F] rounded-full px-3 py-0.5 text-xs font-bold">
            02 · A vaga que você quer
          </span>
          <p className="text-xs text-[#1F1F1F]/70 mt-3 mb-2">
            Cole a descrição completa da vaga, incluindo requisitos e atividades.
          </p>
          <textarea
            rows={7}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Ex.: Assistente de operações júnior. Organização de processos, planilhas e indicadores..."
            className="w-full p-3 text-sm border border-[#1F1F1F]/30 rounded-xl focus:outline-none focus:border-[#6B0F62]"
          />
        </div>
      </div>

      <div className="bg-[#F78AD0]/30 border-[1.5px] border-[#1F1F1F] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <label className="flex items-start gap-2.5 text-xs font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            required
            className="mt-0.5 accent-[#6B0F62]"
          />
          <span>Autorizo o uso dos meus dados para esta análise conforme a LGPD.</span>
        </label>

        <button type="submit" className="nisia-btn-primary text-sm px-6 py-3 shrink-0 w-full sm:w-auto">
          Analisar compatibilidade ↗
        </button>
      </div>
    </form>
  );
}