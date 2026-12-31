import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Search } from 'lucide-react';
import { CompanyShell, COMPANY_FOCUS_PLUM } from '../../components/CompanyShell';
import { TALENTS, TALENT_LEVELS } from '../../data/companyTalents';

export function CompanyTalents() {
  const searchId = useId();
  const levelId = useId();
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('Todas');

  const filtered = useMemo(
    () =>
      TALENTS.filter((talent) => {
        const searchable = `${talent.name} ${talent.role} ${talent.skills.join(' ')}`.toLowerCase();
        return (
          searchable.includes(search.toLowerCase()) &&
          (level === 'Todas' || talent.level === level)
        );
      }),
    [search, level],
  );

  return (
    <CompanyShell title="Encontrar talentos" active="talents">
      <section className="nisia-card p-4 mb-5">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <label htmlFor={searchId} className="sr-only">
              Buscar talentos por cargo, habilidade ou nome
            </label>
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#57454F] pointer-events-none"
              aria-hidden="true"
            />
            <input
              id={searchId}
              className={`nisia-input pl-11! ${COMPANY_FOCUS_PLUM}`}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cargo, habilidade ou nome..."
            />
          </div>

          <div>
            <label htmlFor={levelId} className="sr-only">
              Filtrar por senioridade
            </label>
            <select
              id={levelId}
              className={`nisia-input md:w-[220px] ${COMPANY_FOCUS_PLUM}`}
              value={level}
              onChange={(event) => setLevel(event.target.value)}
            >
              <option value="Todas">Todas</option>
              {TALENT_LEVELS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <p className="text-xs font-bold text-[#57454F] mb-3">
        {filtered.length} {filtered.length === 1 ? 'talento encontrado' : 'talentos encontrados'}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((talent) => (
          <article key={talent.id} className="nisia-card p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#F4E7F1] border border-[#DACECA] flex items-center justify-center text-sm font-extrabold text-[#6B0F62]">
                  {talent.initials}
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-[#6B0F62]">{talent.name}</h2>
                  <p className="text-xs text-[#57454F]">{talent.location}</p>
                </div>
              </div>
              <span className="rounded-full bg-[#EFF5D7] text-[#354707] px-2.5 py-1 text-xs font-extrabold">
                {talent.match}%
              </span>
            </div>

            <p className="mt-4 text-sm font-extrabold text-[#251823]">
              {talent.role} · {talent.level}
            </p>
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Competências">
              {talent.skills.slice(0, 3).map((skill) => (
                <li
                  key={skill}
                  className="rounded-full bg-[#FAF6F0] border border-[#DACECA] px-2.5 py-1 text-[11px] font-bold text-[#57454F]"
                >
                  {skill}
                </li>
              ))}
            </ul>

            <Link
              to={`/empresas/talentos/${talent.id}`}
              className={`nisia-btn-secondary mt-5 w-full ${COMPANY_FOCUS_PLUM}`}
            >
              Ver perfil
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </article>
        ))}
      </div>
    </CompanyShell>
  );
}