import { Search } from 'lucide-react';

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
    <aside className="nisia-card p-4 sm:p-5">
      <h2 className="text-sm font-extrabold mb-3">{title}</h2>

      <div className="relative mb-3.5">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#1F1F1F]/50" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#1F1F1F]/30 rounded-full focus:outline-none focus:border-[#6B0F62]"
        />
      </div>

      <div className="flex lg:flex-col gap-2 overflow-x-auto pb-1 lg:pb-0 lg:overflow-visible">
        {areas.map((area) => {
          const active = selectedArea === area;
          return (
            <button
              key={area}
              type="button"
              onClick={() => onSelectArea(area)}
              className={`text-left text-xs font-semibold px-3.5 py-2 rounded-full border whitespace-nowrap transition-colors shrink-0 lg:shrink ${
                active
                  ? 'bg-[#6B0F62] text-white border-[#6B0F62]'
                  : 'bg-white text-[#1F1F1F] border-[#1F1F1F]/25 hover:border-[#1F1F1F]'
              }`}
            >
              {active ? `✓ ${area}` : area}
            </button>
          );
        })}
      </div>
    </aside>
  );
}