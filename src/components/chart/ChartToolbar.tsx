import { X } from 'lucide-react';

type Timeframe = '1H' | '1D';

interface ChartToolbarProps {
  symbol: string;
  activeTimeframe?: Timeframe;
  onTimeframeChange?: (tf: Timeframe) => void;
  onClose?: () => void; // Añadimos la opción de cerrar desde aquí si quieres
}

export default function ChartToolbar({
  symbol,
  activeTimeframe = '1D',
  onTimeframeChange,
  onClose
}: ChartToolbarProps) {
  const timeframes: Timeframe[] = ['1D', '1H'];

  return (
    <div className="flex items-center justify-between border-b border-[#2a2e39] bg-[#131722] px-4 py-3">
      <div className="flex items-center gap-4">
        {/* Símbolo y Estado (Opcional: puntito verde/rojo de mercado abierto/cerrado) */}
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-[#d1d4dc]">{symbol}</span>
          <span className="flex h-2 w-2 rounded-full bg-[#089981] ring-4 ring-[#089981]/20" title="Market Open"></span>
        </div>

        {/* Separador Vertical */}
        <div className="h-6 w-px bg-[#2a2e39]" />

        {/* Selector de Temporalidad */}
        <div className="flex items-center gap-1">
          {timeframes.map((tf) => (
            <button
              key={tf}
              onClick={() => onTimeframeChange?.(tf)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeTimeframe === tf
                  ? 'bg-[#2962ff] text-white'
                  : 'text-[#787b86] hover:bg-[#2a2e39] hover:text-[#d1d4dc]'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>
          
      {/* Botón de Cerrar (integrado en la toolbar para mejor alineación) */}
      {onClose && (
        <button
          onClick={onClose}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#787b86] transition-colors hover:bg-[#2a2e39] hover:text-[#d1d4dc]"
          aria-label="Cerrar"
        >
          <X className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
