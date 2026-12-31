import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Brain } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { PracticeLabPanel } from '../components/PracticeLabPanel';

export function PracticeLabPage() {
  const [searchParams] = useSearchParams();
  const trackSlug = searchParams.get('trilha') || undefined;

  return (
    <div className="min-w-0 pt-6 sm:pt-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/trilhas"
          className="inline-flex items-center gap-2 text-xs font-extrabold text-[#57454F] hover:text-[#251823]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Voltar para trilhas</span>
        </Link>

        {trackSlug && (
          <span className="rounded-full bg-[#F4E7F1] border border-[#1F1F1F] px-3 py-1 text-xs font-bold text-[#6B0F62]">
            Foco: {trackSlug}
          </span>
        )}
      </div>

      <PageHeader
        eyebrow="Trilhas / Laboratório IA"
        title="Provas práticas & fala"
        subtitle="Treine lógica mental, concordância verbal e respostas orais de entrevista com dicas graduais e revisão de IA."
        badgeText="Tela de treino"
        badgeColor="lime"
        badgeIcon={<Brain className="w-4 h-4" aria-hidden="true" />}
      />

      <PracticeLabPanel trackSlug={trackSlug} />
    </div>
  );
}

export default PracticeLabPage;