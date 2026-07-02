import React from 'react';
import { Search, Flame, Award, Sliders, DollarSign, Eye, Clock, Star, Zap } from 'lucide-react';

interface FilterState {
  search: string;
  category: string;
  rarity: string;
  exterior: string;
  auctionType: string;
  sortBy: string;
}

interface SidebarFiltersProps {
  filters: FilterState;
  setFilters: (filters: FilterState) => void;
}

export default function SidebarFilters({ filters, setFilters }: SidebarFiltersProps) {
  const handleFilterChange = (key: keyof FilterState, value: string) => {
    setFilters({
      ...filters,
      [key]: value
    });
  };

  const categories = [
    { value: 'all', label: 'Todos os Itens' },
    { value: 'knife', label: '★ Facas (Knives)' },
    { value: 'glove', label: '★ Luvas (Gloves)' },
    { value: 'rifle', label: 'Fuzis (Rifles)' },
    { value: 'sniper', label: 'Snipers (AWP/SSG)' },
    { value: 'pistol', label: 'Pistolas (Pistols)' }
  ];

  const rarities = [
    { value: 'all', label: 'Todas as Raridades' },
    { value: 'extraordinary', label: 'Extraordinário / Ouro' },
    { value: 'covert', label: 'Secreta (Covert - Vermelha)' },
    { value: 'classified', label: 'Confidencial (Classified - Roxa)' },
    { value: 'restricted', label: 'Restrita (Restricted - Lilás)' }
  ];

  const conditions = [
    { value: 'all', label: 'Qualquer Desgaste' },
    { value: 'FN', label: 'Nova de Fábrica (FN)' },
    { value: 'MW', label: 'Pouco Usada (MW)' },
    { value: 'FT', label: 'Testada em Campo (FT)' },
    { value: 'WW', label: 'Bem Desgastada (WW)' },
    { value: 'BS', label: 'Veterana de Guerra (BS)' }
  ];

  const auctionTypes = [
    { value: 'all', label: 'Todos os Leilões' },
    { value: 'flash', label: 'Leilões Relâmpago', icon: Zap },
    { value: 'standard', label: 'Leilões Padrão', icon: Clock },
    { value: 'highlighted', label: 'Leilões em Destaque', icon: Star }
  ];

  const sortingOptions = [
    { value: 'ending-soon', label: 'Menor tempo restante' },
    { value: 'highest-bid', label: 'Maior lance atual' },
    { value: 'lowest-start', label: 'Menor preço inicial' },
    { value: 'watchlist', label: 'Mais favoritados (Populares)' }
  ];

  return (
    <aside className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 text-slate-100 flex flex-col gap-6 shadow-xl">
      <div className="flex items-center gap-2 border-b border-white/10 pb-3">
        <Sliders className="w-4 h-4 text-cyan-400" />
        <h3 className="font-bold text-sm tracking-wide uppercase text-white">Filtros de Busca</h3>
      </div>

      {/* Search Input */}
      <div className="relative">
        <input
          type="text"
          placeholder="Buscar skin, adesivo..."
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          className="w-full bg-[#0b0e14]/50 border border-white/10 hover:border-white/20 focus:border-cyan-500 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white outline-none transition-all placeholder:text-slate-500 font-medium backdrop-blur-sm"
        />
        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
      </div>

      {/* Category Grid Selection */}
      <div className="space-y-2">
        <label className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold">Categoria de Armas</label>
        <div className="flex flex-col gap-1">
          {categories.map((c) => (
            <button
              key={c.value}
              onClick={() => handleFilterChange('category', c.value)}
              className={`text-left px-3 py-2 text-xs rounded-lg font-medium transition-all flex items-center justify-between ${
                filters.category === c.value
                  ? 'bg-cyan-500/10 text-cyan-400 font-semibold border-l-2 border-cyan-500'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Rarity Selector */}
      <div className="space-y-2">
        <label className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold">Raridade do Item</label>
        <select
          value={filters.rarity}
          onChange={(e) => handleFilterChange('rarity', e.target.value)}
          className="w-full bg-[#0b0e14]/50 border border-white/10 focus:border-cyan-500 text-xs text-slate-200 py-2.5 px-3 rounded-xl outline-none cursor-pointer backdrop-blur-sm"
        >
          {rarities.map((r) => (
            <option key={r.value} value={r.value} className="bg-[#1a1f2e]">
              {r.label}
            </option>
          ))}
        </select>
      </div>

      {/* Condition Selector */}
      <div className="space-y-2">
        <label className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold">Condição Exterior</label>
        <select
          value={filters.exterior}
          onChange={(e) => handleFilterChange('exterior', e.target.value)}
          className="w-full bg-[#0b0e14]/50 border border-white/10 focus:border-cyan-500 text-xs text-slate-200 py-2.5 px-3 rounded-xl outline-none cursor-pointer backdrop-blur-sm"
        >
          {conditions.map((c) => (
            <option key={c.value} value={c.value} className="bg-[#1a1f2e]">
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {/* Type of Auction Selector */}
      <div className="space-y-2">
        <label className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold">Tipo de Leilão</label>
        <div className="grid grid-cols-2 gap-1.5">
          {auctionTypes.map((t) => (
            <button
              key={t.value}
              onClick={() => handleFilterChange('auctionType', t.value)}
              className={`py-2 px-2.5 flex items-center justify-center gap-1.5 text-[11px] rounded-lg border font-semibold transition-all cursor-pointer ${
                filters.auctionType === t.value
                  ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400'
                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {t.icon && <t.icon className="w-3.5 h-3.5" />}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sorting Selector */}
      <div className="space-y-2 border-t border-white/10 pt-4">
        <label className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold">Ordenar por</label>
        <select
          value={filters.sortBy}
          onChange={(e) => handleFilterChange('sortBy', e.target.value)}
          className="w-full bg-[#0b0e14]/50 border border-white/10 focus:border-cyan-500 text-xs text-slate-200 py-2.5 px-3 rounded-xl outline-none cursor-pointer font-medium backdrop-blur-sm"
        >
          {sortingOptions.map((o) => (
            <option key={o.value} value={o.value} className="bg-[#1a1f2e]">
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {/* Clear Filters Button */}
      <button
        onClick={() => {
          setFilters({
            search: '',
            category: 'all',
            rarity: 'all',
            exterior: 'all',
            auctionType: 'all',
            sortBy: 'ending-soon',
          });
        }}
        className="w-full border border-white/10 hover:bg-white/5 hover:border-white/20 text-slate-400 hover:text-white text-xs py-2.5 rounded-xl font-semibold transition-all cursor-pointer backdrop-blur-sm"
      >
        Limpar Filtros
      </button>
    </aside>
  );
}
