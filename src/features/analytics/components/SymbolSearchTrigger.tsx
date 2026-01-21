import { type MouseEvent, useEffect, useState } from 'react';

import type { SymbolHit } from '@/features/analytics/services/symbolSearch.service';
import SymbolSearchModal from './SymbolSearch';

type Props = {
  value?: SymbolHit | null;
  onChange?: (hit: SymbolHit | null) => void;
  placeholder?: string; // placeholder cuando no hay seleccion
  className?: string;
};

export default function SymbolSearchTrigger({
  value = null,
  onChange,
  placeholder = 'Buscar simbolo',
  className = '',
}: Props) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<SymbolHit | null>(value);

  // Sincroniza la seleccion externa con el estado interno
  useEffect(() => { setSelected(value ?? null); }, [value]);

  const handleSelect = (hit: SymbolHit) => {
    setSelected(hit);
    onChange?.(hit);
    setOpen(false);
  };

  const clear = (event: MouseEvent) => {
    event.stopPropagation();
    setSelected(null);
    onChange?.(null);
  };

  const label = selected
    ? `${selected.symbol} - ${selected.name}`
    : `${placeholder}  (Ctrl/Cmd + K)`;

  return (
    <>
      <button
        className={[
          'h-10 w-full md:w-[320px] rounded-xl border bg-card shadow-sm text-sm',
          'pl-9 pr-10 text-left hover:bg-muted transition',
          'relative',
          className,
        ].join(' ')}
        onClick={() => setOpen(true)}
        title="Abrir buscador (Ctrl/Cmd + K)"
      >
        {/* lupa */}
        <span className="absolute left-3 top-1/2 -translate-y-1/2 opacity-70">
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path
              d="M21 21l-4.35-4.35M10 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z"
              stroke="currentColor"
              strokeWidth="1.5"
              fill="none"
            />
          </svg>
        </span>

        <span className="truncate">{label}</span>

        {/* clear (solo si hay seleccion) */}
        {selected && (
          <span
            onClick={clear}
            className="absolute right-2 top-1/2 -translate-y-1/2 inline-grid place-items-center size-7 rounded-lg border hover:bg-muted"
            title="Limpiar seleccion"
          >
            <svg width="14" height="14" viewBox="0 0 24 24">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          </span>
        )}
      </button>

      <SymbolSearchModal
        open={open}
        onOpenChange={setOpen}
        onSelect={handleSelect}
      />
    </>
  );
}
