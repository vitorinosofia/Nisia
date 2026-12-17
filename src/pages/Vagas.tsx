import { useEffect, useState } from 'react';
import { Briefcase } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { PageHeader } from '../components/PageHeader';
import { FilterSidebar } from '../components/FilterSidebar';
import { CatalogCard } from '../components/CatalogCard';
import { RecommendationCard } from '../components/RecommendationCard';

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  source_name: string;
  apply_url: string;
  category: string;
}

const AREAS = [
  'Todas',
  'Auxiliar Administrativo',
  'Tecnologia',
  'Atendimento',
  'Design',
  'Marketing',
  'Gestão',
];

export function Vagas() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedArea, setSelectedArea] = useState('Todas');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadJobs() {
      setLoading(true);
      let query = supabase.from('jobs').select('*').order('created_at', { ascending: false });

      if (selectedArea !== 'Todas') {
        query = query.ilike('category', `%${selectedArea}%`);
      }

      const { data, error } = await query;
      if (!error && data) {
        setJobs(data);
      }
      setLoading(false);
    }

    loadJobs();
  }, [selectedArea]);

  const filteredJobs = jobs.filter((job) =>
    `${job.title} ${job.company} ${job.description ?? ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div>
      <PageHeader
        eyebrow="Catálogo / 02"
        title="Vagas de trabalho"
        subtitle="Encontre oportunidades alinhadas ao seu nível, à sua área e ao seu momento de carreira."
        badgeText="Encontre seu lugar"
        badgeColor="lime"
        badgeIcon={<Briefcase className="w-4 h-4" />}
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
          <p className="text-sm font-bold mb-4">
            {loading ? 'Carregando vagas...' : `${filteredJobs.length} vagas encontradas`}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
            {filteredJobs.map((job, idx) => (
              <CatalogCard
                key={job.id}
                index={idx}
                tagLabel="Vaga"
                category={job.category || 'Oportunidade'}
                meta={`${job.location} · ${job.source_name}`}
                title={job.title}
                description={`${job.company} — ${job.description ?? ''}`}
                icon={<Briefcase className="w-4 h-4" />}
                actionLabel={`Ver vaga em ${job.source_name}`}
                href={job.apply_url}
              />
            ))}

            <RecommendationCard />
          </div>
        </section>
      </div>
    </div>
  );
}