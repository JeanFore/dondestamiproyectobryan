import { useState, useMemo, useRef, useEffect } from 'react';
import { Check, ChevronsUpDown, Plus, Search } from 'lucide-react';
import type { Instrument } from '../services/portfolio.api';

type InstrumentSelectProps = {
  instruments: Instrument[];
  value: number | null; // ID del instrumento seleccionado
  onChange: (instrument: Instrument) => void;
  onCreateNew: () => void; // Callback para abrir el modal de crear instrumento
};

export default function InstrumentSelect({
  instruments,
  value,
  onChange,
  onCreateNew,
}: InstrumentSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedInstrument = useMemo(
    () => instruments.find((i) => i.id === value),
    [instruments, value]
  );

  const filteredInstruments = useMemo(() => {
    if (!search) return instruments.slice(0, 50); // Mostrar máx 50 al inicio
    const query = search.toLowerCase();
    return instruments.filter(
      (i) =>
        i.symbol.toLowerCase().includes(query) ||
        i.name.toLowerCase().includes(query)
    );
  }, [instruments, search]);

  // Clic outside para cerrar
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <label className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        Instrumento
      </label>

      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex h-10 w-full items-center justify-between rounded-2xl border border-border/60 bg-background/40 px-3 text-left text-sm text-foreground transition-colors hover:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/50"
      >
        <span className="truncate">
          {selectedInstrument
            ? `${selectedInstrument.symbol} - ${selectedInstrument.name}`
            : 'Seleccionar instrumento...'}
        </span>
        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </button>

      {open && (
        <div className="absolute z-50 mt-2 w-full rounded-xl border border-white/10 bg-gray-950 p-2 shadow-2xl">
          {/* Buscador */}
          <div className="flex items-center border-b border-white/10 px-3 pb-2">
            <Search className="mr-2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent py-2 text-sm text-white placeholder-gray-500 focus:outline-none"
              autoFocus
            />
          </div>

          {/* Lista de opciones */}
          <div className="max-h-[200px] overflow-y-auto py-2">
            {filteredInstruments.length === 0 ? (
              <p className="px-2 py-4 text-center text-sm text-gray-500">
                No se encontraron resultados.
              </p>
            ) : (
              filteredInstruments.map((instrument) => (
                <button
                  key={instrument.id}
                  type="button"
                  onClick={() => {
                    onChange(instrument);
                    setOpen(false);
                    setSearch('');
                  }}
                  className={`flex w-full items-center rounded-lg px-3 py-2 text-sm transition-colors hover:bg-white/10
                    ${instrument.id === value ? 'bg-primary/20 text-primary' : 'text-gray-300'}
                  `}
                >
                  <span className="flex-1 text-left truncate">
                    <span className="font-semibold">{instrument.symbol}</span>
                    <span className="ml-2 text-gray-500">{instrument.name}</span>
                  </span>
                  {instrument.id === value && <Check className="ml-2 h-4 w-4" />}
                </button>
              ))
            )}
          </div>

          {/* Botón de crear nuevo */}
          <div className="border-t border-white/10 pt-2">
            <button
              type="button"
              onClick={() => {
                onCreateNew();
                setOpen(false);
              }}
              className="flex w-full items-center text-white justify-center gap-2 rounded-lg bg-white/5 px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-white/10"
            >
              <Plus className="h-4 w-4" />
              Crear nuevo instrumento
            </button>
          </div>
        </div>
      )}
    </div>
  );
}