import { useState } from 'react';
import { Compass } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { FilterSidebar } from '../components/FilterSidebar';
import { CatalogCard } from '../components/CatalogCard';
import { RecommendationCard } from '../components/RecommendationCard';

const TRACKS = [
  {
    id: '1',
    area: 'Gestão',
    meta: 'Iniciante · 6 etapas',
    title: 'Auxiliar administrativo',
    description: 'Aprenda a organizar documentos, planilhas e rotinas de escritório.',
  },
  {
    id: '2',
    area: 'Tecnologia',
    meta: 'Intermediário · 8 etapas',
    title: 'Trilha: de Júnior para Pleno',
    description: 'Ganhe autonomia para entregar projetos de tecnologia.',
  },
  {
    id: '3',
    area: 'Atendimento',
    meta: 'Iniciante · 5 etapas',
    title: 'Atendimento com empatia',
    description: 'Pratique escuta ativa, comunicação e resolução de conflitos.',
  },
];

const AREAS = ['Todas', 'Gestão', 'Tecnologia', 'Atendimento'];

export function Trilhas() {
  const [selectedArea, setSelectedArea] = useState('Todas');
  const [search, setSearch] = useState('');

  const filtered = TRACKS.filter((t) => {
    const matchArea = selectedArea === 'Todas' || t.area === selectedArea;
    const matchSearch = `${t.title} ${t.description}`.toLowerCase().includes(search.toLowerCase());
    return matchArea && matchSearch;
  });

  return (
    <div>
      <PageHeader
        eyebrow="Catálogo / 01"
        title="Trilhas de aprendizagem"
        subtitle="Desenvolva novas habilidades com planos de estudo para cada momento da sua carreira."
        badgeText="Aprenda no seu ritmo"
        badgeColor="pink"
        badgeIcon={<Compass className="w-4 h-4" />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 lg:gap-8 items-start">
        <FilterSidebar
          areas={AREAS}
          selectedArea={selectedArea}
          onSelectArea={setSelectedArea}
          search={search}
          onSearchChange={setSearch}
        />

        <section>
          <p className="text-sm font-bold mb-4">{filtered.length} trilhas encontradas</p>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
            {filtered.map((track, idx) => (
              <CatalogCard
                key={track.id}
                index={idx}
                tagLabel="Trilha"
                category={track.area}
                meta={track.meta}
                title={track.title}
                description={track.description}
                icon={<Compass className="w-4 h-4" />}
                actionLabel="Ver trilha"
                to="/analise"
              />
            ))}
            <RecommendationCard />
          </div>
        </section>
      </div>
    </div>
  );
}