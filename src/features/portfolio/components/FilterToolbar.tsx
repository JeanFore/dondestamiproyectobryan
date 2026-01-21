import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, Filter, Loader2 } from 'lucide-react';
import type { AppliedFilters } from '@/features/portfolio/types';
import type { Instrument, PortfolioProfile } from '@/features/portfolio/services/portfolio.api';
import {
  ASSET_TYPE_OPTIONS,
  PROFILE_OPTIONS,
  SOURCE_OPTIONS,
} from '@/features/portfolio/constants';

type FilterToolbarProps = {
  pending: AppliedFilters;
  onPendingChange: (filters: AppliedFilters) => void;
  onApply: () => void;
  onReset: () => void;
  accounts: string[];
  loading: boolean;
  instruments: Instrument[];
};

export default function FilterToolbar({
  pending,
  onPendingChange,
  onApply,
  onReset,
  accounts,
  loading,
  instruments,
}: FilterToolbarProps) {
  const handleChange = <K extends keyof AppliedFilters>(field: K, value: AppliedFilters[K]) => {
    onPendingChange({
      ...pending,
      [field]: value,
    });
  };

  const [isDatalistOpen, setIsDatalistOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const filteredInstruments = useMemo(() => {
    if (!pending.search) {
      return instruments; // Mostrar todos si no hay búsqueda
    }
    const query = pending.search.toLowerCase();
    return instruments.filter(
      inst =>
        inst.symbol.toLowerCase().includes(query) ||
        inst.name.toLowerCase().includes(query)
    );
  }, [instruments, pending.search]);

  // Maneja el clic en un item del dropdown
  const handleInstrumentSelect = (symbol: string) => {
    handleChange('search', symbol);
    setIsDatalistOpen(false);
  };

  // Cierra el dropdown si se hace clic fuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsDatalistOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [searchRef]);
  return (
    // CAMBIO: Aumentamos el padding general para que "respire"
    <div className="rounded-3xl border border-border/70 bg-card/80 p-4 backdrop-blur">
      <div className="flex flex-wrap items-center gap-3">
        <FilterBadge label="Perfil">
          <select
            value={pending.profile}
            onChange={event => handleChange('profile', event.target.value as PortfolioProfile)}
            // CAMBIO: Sin borde, sin fondo, sin outline. El padre se encarga.
            className="h-9 rounded-r-2xl border-none bg-transparent px-3 text-xs outline-none"
          >
            {PROFILE_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FilterBadge>
        <FilterBadge label="Cuenta">
          <select
            value={pending.accountCode}
            onChange={event => handleChange('accountCode', event.target.value)}
            // CAMBIO: Mismo estilo limpio
            className="h-9 rounded-r-2xl border-none bg-transparent px-3 text-xs outline-none"
          >
            <option value="all">Todas</option>
            {accounts.map(account => (
              <option key={account} value={account}>
                {account}
              </option>
            ))}
          </select>
        </FilterBadge>
        <FilterBadge label="Fuente">
          <select
            value={pending.source}
            onChange={event => handleChange('source', event.target.value as FilterToolbarProps['pending']['source'])}
            // CAMBIO: Mismo estilo limpio
            className="h-9 rounded-r-2xl border-none bg-transparent px-3 text-xs outline-none"
          >
            {SOURCE_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FilterBadge>
        <FilterBadge label="Asset">
          <select
            value={pending.assetType}
            onChange={event => handleChange('assetType', event.target.value as FilterToolbarProps['pending']['assetType'])}
            // CAMBIO: Mismo estilo limpio
            className="h-9 rounded-r-2xl border-none bg-transparent px-3 text-xs outline-none"
          >
            {ASSET_TYPE_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FilterBadge>
        <FilterBadge label="Tax rate">
          <input
            type="number"
            step="0.01"
            min="0"
            max="1"
            value={pending.taxRate}
            onChange={event => handleChange('taxRate', Number(event.target.value) || 0)}
            // CAMBIO: Mismo estilo limpio
            className="h-9 w-20 rounded-r-2xl border-none bg-transparent px-3 text-xs outline-none"
          />
        </FilterBadge>
        
        {/* CAMBIO: El buscador ahora usa el mismo fondo, hover y focus que los badges */}
        <div 
          className="relative flex-1" 
          ref={searchRef}
        >
          <div className="flex items-center gap-2 rounded-2xl bg-muted/50 px-3 py-2 text-xs transition-colors hover:bg-muted/70 focus-within:ring-2 focus-within:ring-primary/50">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              className="w-full bg-transparent text-xs outline-none"
              placeholder="Buscar simbolo, nombre, notas..."
              value={pending.search}
              onChange={event => {
                handleChange('search', event.target.value);
                setIsDatalistOpen(true); // Abrir al escribir
              }}
              onFocus={() => setIsDatalistOpen(true)} // Abrir al hacer foco
              autoComplete="off" // Desactivar autocompletado nativo
              // Se eliminó la prop 'list'
            />
          </div>

          {/* CAMBIO: Este es el nuevo dropdown personalizado */}
          {isDatalistOpen && filteredInstruments.length > 0 && (
            <div className="absolute left-0 right-0 top-full z-[9999] mt-2 overflow-hidden rounded-2xl border border-border/70 bg-background shadow-lg">
              {/* Contenedor con max-height y scroll */}
              <div 
                className="overflow-y-auto" 
                // Aprox 4 items (calculado)
                style={{ maxHeight: '180px' }} 
              >
                {filteredInstruments.map(instrument => (
                  <button
                    type="button"
                    key={instrument.id}
                    className="flex w-full flex-col items-start px-4 py-2 text-left text-xs transition-colors hover:bg-muted/50"
                    onClick={() => handleInstrumentSelect(instrument.symbol)}
                  >
                    <span className="font-semibold text-foreground">{instrument.symbol}</span>
                    <span className="text-muted-foreground">{instrument.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="ml-auto flex items-center gap-3">
          <button
            type="button"
            onClick={onReset}
            // CAMBIO: Sin borde y con un hover más claro
            className="inline-flex h-9 items-center justify-center rounded-2xl border-none px-4 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted/70"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={onApply}
            // CAMBIO: Hover más sutil que cambiar la opacidad
            className="inline-flex h-9 items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            disabled={loading}
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ChevronDown className="h-3.5 w-3.5" />}
            Aplicar
          </button>
        </div>
      </div>
    </div>
  );
}



function FilterBadge({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-0 rounded-2xl bg-muted/50 text-xs text-muted-foreground transition-colors hover:bg-muted/70 focus-within:ring-2 focus-within:ring-primary/50">
      <span className="font-semibold uppercase tracking-wide px-3">
        {label}
      </span>
      {children}
    </div>
  );
}