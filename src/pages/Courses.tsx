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

  useEffect(() => {
    async function loadCourses() {
      setLoading(true);
      let query = supabase.from('courses').select('*').order('created_at', { ascending: false });
      if (selectedArea !== 'Todas') {
        query = query.eq('category', selectedArea);
      }
      const { data, error } = await query;
      if (!error && data) setCourses(data);
      setLoading(false);
    }
    loadCourses();
  }, [selectedArea]);

  const filtered = courses.filter((c) =>
    `${c.title} ${c.description ?? ''}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <PageHeader
        eyebrow="Catálogo / 03"
        title="Cursos"
        subtitle="Aprenda no seu ritmo com cursos que ajudam a desenvolver habilidades para o dia a dia."
        badgeText="Pratique novas habilidades"
        badgeColor="orange"
        badgeIcon={<BookOpen className="w-4 h-4" />}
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

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
            {filtered.map((course, idx) => (
              <CatalogCard
                key={course.id}
                index={idx}
                tagLabel="Curso"
                category={course.category}
                meta={`${course.level} · ${course.duration}`}
                title={course.title}
                description={course.description ?? ''}
                icon={<BookOpen className="w-4 h-4" />}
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