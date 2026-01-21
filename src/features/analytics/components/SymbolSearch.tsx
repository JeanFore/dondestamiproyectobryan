import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import SearchBox from './SearchBox';
import AssetChips from './AssetChips';
import ResultRow from './ResultRow';
import {
  searchSymbols,
  type AssetClass,
  type SymbolHit,
} from '@/features/analytics/services/symbolSearch.service';
import { useSession } from '@/core/store/session.slice';

function useDebounced<T>(value: T, ms = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return debounced;
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (hit: SymbolHit) => void;
  /** Abre con Ctrl/Cmd+K. Default: true */
  hotkey?: boolean;
};

export default function SymbolSearchModal({ open, onOpenChange, onSelect, hotkey = true }: Props) {
  const [query, setQuery] = useState('');
  const [asset, setAsset] = useState<AssetClass>('All');
  const [loading, setLoading] = useState(false);
  const [hits, setHits] = useState<SymbolHit[]>([]);
  const [index, setIndex] = useState(0);
  const mode = useSession(state => state.mode);
  const profile = mode === 'REAL' ? 'real' : 'paper';

  const debouncedQuery = useDebounced(query, 300);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Abrir con Ctrl/Cmd + K
  useEffect(() => {
    if (!hotkey) return;
    const handleKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onOpenChange(true);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [hotkey, onOpenChange]);

  // Bloquear scroll del body cuando el modal esta abierto + focus en input
  useEffect(() => {
    if (open) {
      document.body.classList.add('overflow-hidden');
      setTimeout(() => inputRef.current?.focus(), 0);
    } else {
      document.body.classList.remove('overflow-hidden');
      setQuery('');
      setHits([]);
      setIndex(0);
    }
    return () => document.body.classList.remove('overflow-hidden');
  }, [open]);

  // Buscar simbolos
  useEffect(() => {
    if (!open) return;
    setLoading(true);
    searchSymbols(debouncedQuery, asset, { profile })
      .then(result => {
        setHits(result);
        setIndex(0);
      })
      .finally(() => setLoading(false));
  }, [debouncedQuery, asset, open, profile]);

  // Navegacion con el teclado
  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onOpenChange(false);
      if (!hits.length) return;
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setIndex(i => Math.min(i + 1, hits.length - 1));
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setIndex(i => Math.max(i - 1, 0));
      }
      if (event.key === 'Enter') {
        const hit = hits[index];
        if (hit) {
          onSelect(hit);
          onOpenChange(false);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, hits, index, onSelect, onOpenChange]);

  // Auto-scroll al item activo
  useEffect(() => {
    const element = listRef.current?.querySelector<HTMLElement>(`[data-row="${index}"]`);
    element?.scrollIntoView({ block: 'nearest' });
  }, [index]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50">
      {/* backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={() => onOpenChange(false)}
      />

      {/* dialog */}
      <div
        role="dialog"
        aria-modal="true"
        className="absolute left-1/2 top-12 -translate-x-1/2 w-[min(920px,92vw)] rounded-2xl border shadow-2xl bg-card text-card-foreground overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 md:p-5 border-b space-y-3">
          <div className="flex items-center gap-3">
            <span className="inline-grid place-items-center size-8 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border">
              <svg width="18" height="18" viewBox="0 0 24 24" className="opacity-80">
                <path d="M3 3v18h18" stroke="currentColor" strokeWidth="1.5" fill="none" />
                <path d="M6 15l4-6 4 4 4-8" stroke="currentColor" strokeWidth="1.5" fill="none" />
              </svg>
            </span>
            <div>
              <h3 className="text-lg font-semibold leading-none">Symbol Search</h3>
              <p className="text-xs text-muted-foreground">Estilo TradingView, como selector modal</p>
            </div>
            <button
              className="ml-auto h-8 px-3 rounded-lg border text-xs hover:bg-muted"
              onClick={() => onOpenChange(false)}
            >
              Esc
            </button>
          </div>

          <SearchBox ref={inputRef} value={query} onChange={setQuery} />
          <AssetChips value={asset} onChange={setAsset} />
        </div>

        {/* Lista */}
        <div className="max-h-[66vh] overflow-auto">
          {loading ? (
            <LoadingList />
          ) : hits.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-muted-foreground">
              {query ? 'Sin resultados para tu busqueda.' : 'Empieza a escribir para buscar simbolos.'}
            </div>
          ) : (
            <ul ref={listRef} className="divide-y">
              {hits.map((hit, i) => (
                <div key={`${hit.symbol}-${hit.exchange}`} data-row={i}>
                  <ResultRow
                    hit={hit}
                    q={query}
                    active={i === index}
                    onHover={() => setIndex(i)}
                    onClick={() => {
                      onSelect(hit);
                      onOpenChange(false);
                    }}
                  />
                </div>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 md:px-5 py-2 border-t text-[11px] text-muted-foreground flex items-center justify-between">
          <div>Up/Down navegar | Enter seleccionar | Esc cerrar | Ctrl/Cmd+K abrir</div>
          <div className="hidden sm:block">Filtra por clase de activo con los chips</div>
        </div>
      </div>
    </div>,
    document.body
  );
}

function LoadingList() {
  return (
    <ul className="divide-y">
      {Array.from({ length: 6 }).map((_, i) => (
        <li key={i} className="px-4 md:px-5 py-3">
          <div className="flex items-center gap-3 animate-pulse">
            <div className="size-9 rounded-xl bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-1/3 bg-muted rounded" />
              <div className="h-2 w-1/2 bg-muted rounded" />
              <div className="h-2 w-1/4 bg-muted rounded" />
            </div>
            <div className="w-28 space-y-2">
              <div className="h-3 bg-muted rounded" />
              <div className="h-2 bg-muted rounded" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
