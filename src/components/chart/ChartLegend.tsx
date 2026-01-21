// components/chart/ChartLegend.tsx


interface OhlcData {
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number; // Opcional
  time?: string | number;
}

interface ChartLegendProps {
  symbol: string;
  data: OhlcData | null; // Si es null, no muestra nada o muestra el último
}

export default function ChartLegend({ symbol, data }: ChartLegendProps) {
  if (!data) return null;

  const isGreen = data.close >= data.open;
  const colorClass = isGreen ? 'text-[#089981]' : 'text-[#f23645]';

  const change = data.close - data.open;
  const changePercent = (change / data.open) * 100;

  return (
    <div className="pointer-events-none absolute left-3 top-2 z-20 flex flex-col text-xs">
      {/* Primera línea: Símbolo y estado actual */}
      <div className="flex items-baseline gap-2">
        <span className="text-base font-bold text-zinc-100">{symbol}</span>
        <span className="text-zinc-400">· 1D ·</span>
        <span className={`flex items-center gap-1 ${colorClass}`}>
           {/* Indicador visual de estado (opcional) */}
           <span className={`inline-block h-2 w-2 rounded-full ${isGreen ? 'bg-[#089981]' : 'bg-[#f23645]'}`}></span>
        </span>
      </div>

      {/* Segunda línea: OHLC Values - Estilo TradingView puro */}
      <div className="mt-1 flex flex-wrap items-center gap-x-3 font-mono opacity-90">
        <div className="flex gap-1">
          <span className="text-zinc-500">O</span>
          <span className={colorClass}>{data.open.toFixed(2)}</span>
        </div>
        <div className="flex gap-1">
          <span className="text-zinc-500">H</span>
          <span className={colorClass}>{data.high.toFixed(2)}</span>
        </div>
        <div className="flex gap-1">
          <span className="text-zinc-500">L</span>
          <span className={colorClass}>{data.low.toFixed(2)}</span>
        </div>
        <div className="flex gap-1">
          <span className="text-zinc-500">C</span>
          <span className={colorClass}>{data.close.toFixed(2)}</span>
        </div>
        <div className="flex gap-1">
          <span className={colorClass}>
            {change > 0 ? '+' : ''}{change.toFixed(2)} ({changePercent > 0 ? '+' : ''}{changePercent.toFixed(2)}%)
          </span>
        </div>
      </div>
    </div>
  );
}