import { Check, Search } from 'lucide-react';

interface FilterSidebarProps {
  title?: string;
  areas: string[];
  selectedArea: string;
  onSelectArea: (area: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
}

export function FilterSidebar({
  title = 'Filtrar por área',
  areas,
  selectedArea,
  onSelectArea,
  search,
  onSearchChange,
  searchPlaceholder = 'Buscar...',
}: FilterSidebarProps) {
  return (
    <aside className="nisia-card p-5">
      <h2 className="text-sm font-extrabold text-[#251823] mb-3">{title}</h2>

      <div className="relative mb-4">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#57454F]" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="w-full bg-[#FFFDFA] text-[#251823] placeholder:text-[#57454F]/70 pl-9 pr-3.5 py-2.5 text-sm border border-[#DACECA] rounded-[12px] focus:outline-none focus:border-[#6B0F62]"
        />
      </div>

      <div className="flex flex-wrap lg:flex-col gap-2">
        {areas.map((area) => {
          const active = selectedArea === area;
          return (
            <button
              key={area}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectArea(area)}
              className={`text-left text-xs font-bold px-3.5 py-2 rounded-[99px] border inline-flex items-center gap-1.5 transition-colors ${
                active
                  ? 'bg-[#6B0F62] text-[#FFFDFA] border-[#6B0F62]'
                  : 'bg-[#FFFDFA] text-[#251823] border-[#DACECA] hover:border-[#1F1F1F]'
              }`}
            >
              {active && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
              <span>{area}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}