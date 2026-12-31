import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { PageHeader } from '../components/PageHeader';
import { FilterSidebar } from '../components/FilterSidebar';
import { CatalogCard } from '../components/CatalogCard';
import { RecommendationCard } from '../components/RecommendationCard';

interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  level: string;
  duration: string;
  course_url: string;
}

const AREAS = ['Todas', 'Gestão', 'Atendimento', 'Design', 'Tecnologia'];

export function Cursos() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedArea, setSelectedArea] = useState('Todas');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    async function loadCourses() {
      setLoading(true);
      setLoadError(false);
      let query = supabase.from('courses').select('*').order('created_at', { ascending: false });
      if (selectedArea !== 'Todas') {
        query = query.eq('category', selectedArea);
      }
      const { data, error } = await query;
      if (error) {
        setLoadError(true);
        setCourses([]);
      } else {
        setCourses(data ?? []);
      }
      setLoading(false);
    }
    void loadCourses();
  }, [selectedArea]);

  const filtered = courses.filter((course) =>
    `${course.title} ${course.description ?? ''}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div>
      <PageHeader
        eyebrow="Catálogo / 03"
        title="Cursos"
        subtitle="Aprenda no seu ritmo com cursos que ajudam a desenvolver habilidades para o dia a dia."
        badgeText="Pratique novas habilidades"
        badgeColor="orange"
        badgeIcon={<BookOpen className="w-4 h-4" aria-hidden="true" />}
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
            {loading ? 'Carregando cursos...' : `${filtered.length} cursos encontrados`}
          </p>

          {!loading && loadError && (
            <div className="mb-5 rounded-[16px] border border-[#8E213C]/30 bg-[#FCE9EB] p-5 text-sm font-bold text-[#8E213C]">
              Não foi possível carregar os cursos agora. Tente atualizar a página.
            </div>
          )}

          {!loading && !loadError && filtered.length === 0 && (
            <div className="mb-5 rounded-[16px] border border-[#DACECA] bg-[#FFFDFA] p-5 text-sm font-bold text-[#57454F]">
              Nenhum curso cadastrado nesta área.
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
            {filtered.map((course, index) => (
              <CatalogCard
                key={course.id}
                index={index}
                tagLabel="Curso"
                category={course.category}
                meta={`${course.level} · ${course.duration}`}
                title={course.title}
                description={course.description ?? ''}
                icon={<BookOpen className="w-4 h-4" aria-hidden="true" />}
                actionLabel="Ver curso"
                href={course.course_url}
              />
            ))}
            <RecommendationCard />
          </div>
        </section>
      </div>
    </div>
  );
}
