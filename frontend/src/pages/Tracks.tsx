import { useState } from 'react';
import { Compass } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { FilterSidebar } from '../components/FilterSidebar';
import { CatalogCard } from '../components/CatalogCard';
import { RecommendationCard } from '../components/RecommendationCard';
import { baseFrontendWebCourse } from '../data/courses/base-frontend-web';

const TRACKS_AND_COURSES = [baseFrontendWebCourse];

const AREAS = ['Todas', 'Frontend', 'Backend & Dados', 'Gestão', 'Atendimento'];

export function Tracks() {
  const [selectedArea, setSelectedArea] = useState('Todas');
  const [search, setSearch] = useState('');

  const tracks = TRACKS_AND_COURSES.filter((item) => item.tipo === 'Trilha');

  const filtered = tracks.filter((track) => {
    const matchArea = selectedArea === 'Todas' || track.area === selectedArea;
    const matchSearch = `${track.titulo} ${track.descricao} ${track.area}`
      .toLowerCase()
      .includes(search.toLowerCase());
    return matchArea && matchSearch;
  });

  return (
    <div className="min-w-0">
      <PageHeader
        eyebrow="Catálogo / 01"
        title="Trilhas de aprendizagem"
        subtitle="Desenvolva novas habilidades com planos de estudo práticos para cada momento da sua carreira."
        badgeText="Aprenda no seu ritmo"
        badgeColor="pink"
        badgeIcon={<Compass className="w-4 h-4" />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[244px_minmax(0,1fr)] gap-6 lg:gap-[22px] items-start">
        <FilterSidebar
          areas={AREAS}
          selectedArea={selectedArea}
          onSelectArea={setSelectedArea}
          search={search}
          onSearchChange={setSearch}
        />

        <section className="min-w-0">
          <p className="text-sm font-bold text-[#251823] mb-4">
            {filtered.length}{' '}
            {filtered.length === 1 ? 'trilha encontrada' : 'trilhas encontradas'}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map((track, idx) => {
              const totalLessons = track.modulos.reduce(
                (acc, mod) => acc + mod.aulas.length,
                0,
              );
              return (
                <CatalogCard
                  key={track.slug}
                  index={idx}
                  tagLabel="Trilha"
                  category={track.area}
                  meta={`${track.nivel} · ${totalLessons} ${totalLessons === 1 ? 'aula' : 'aulas'}`}
                  title={track.titulo}
                  description={track.descricao}
                  icon={<Compass className="w-4 h-4" />}
                  actionLabel="Ver trilha"
                  to={`/trilhas/${track.slug}`}
                />
              );
            })}
            <RecommendationCard />
          </div>
        </section>
      </div>
    </div>
  );
}

export default Tracks;