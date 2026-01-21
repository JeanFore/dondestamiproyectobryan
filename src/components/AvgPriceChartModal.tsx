import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import type { CandlestickData, HistogramData, UTCTimestamp } from 'lightweight-charts';
import ModalPortal from '@/features/portfolio/components/ui/ModalPortal';
import PriceChartTV from './chart/PriceChartTV';
import { fetchDailyCandles } from '@/features/marketdata/services/marketdata.api';

type AvgPriceChartModalProps = {
  open: boolean;
  onClose: () => void;
  symbol: string;
  baseCost: number;
  quantity: number;
  initialPrice?: number;
  expectedNetProfit?: number;
  candles?: CandlestickData[];
  volume?: HistogramData[];
  height?: number;
};

export default function AvgPriceChartModal({
  open,
  onClose,
  symbol,
  baseCost,
  quantity,
  initialPrice = 0,
  expectedNetProfit = 0,
  candles = [],
  volume = [],
  height = 600,
}: AvgPriceChartModalProps) {
  const [remoteCandles, setRemoteCandles] = useState<CandlestickData[]>([]);
  const [remoteVolume, setRemoteVolume] = useState<HistogramData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAvgLine, setShowAvgLine] = useState(true);
  const [showInitialLine, setShowInitialLine] = useState(true);
  const [showTargetLine, setShowTargetLine] = useState(true);
  const [timeframe, setTimeframe] = useState<'1D' | '1H'>('1D');

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open || candles.length > 0 || !symbol) {
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    setRemoteCandles([]);
    setRemoteVolume([]);

    fetchDailyCandles({ symbol, timeframe, limit: 200 })
      .then(bars => {
        if (cancelled) return;

        const mappedCandles: CandlestickData[] = bars.map(bar => {
          const time = Math.floor(new Date(bar.ts).getTime() / 1000) as UTCTimestamp;
          return {
            time,
            open: Number(bar.open),
            high: Number(bar.high),
            low: Number(bar.low),
            close: Number(bar.close),
          };
        });

        const mappedVolume: HistogramData[] = bars.map(bar => {
          const time = Math.floor(new Date(bar.ts).getTime() / 1000) as UTCTimestamp;
          const isUp = Number(bar.close) >= Number(bar.open);
          return {
            time,
            value: Number(bar.volume ?? 0),
            color: isUp ? '#089981' : '#f23645',
          };
        });

        setRemoteCandles(mappedCandles);
        setRemoteVolume(mappedVolume);
      })
      .catch(err => {
        if (cancelled) return;
        setError(err?.message ?? 'Error al cargar datos de mercado');
        setRemoteCandles([]);
        setRemoteVolume([]);
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, symbol, candles.length, timeframe]);

  const chartCandles = useMemo(() => {
    return candles.length ? candles : remoteCandles;
  }, [candles, remoteCandles]);

  const chartVolume = useMemo(() => {
    return volume.length ? volume : remoteVolume;
  }, [volume, remoteVolume]);

  if (!open) return null;

  return (
    <ModalPortal>
      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-md"
        onClick={onClose}
      >
        <div
          className="relative w-[98vw] max-w-7xl overflow-hidden rounded-2xl border border-[#2a2e39] bg-[#131722] shadow-2xl"
          onClick={event => event.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-3 z-50 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#2a2e39]/80 text-zinc-300 transition hover:bg-[#363a45] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="relative h-full w-full">
            {(loading || error) && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#131722]/70 text-sm text-white">
                {loading ? 'Cargando historico...' : error}
              </div>
            )}
            <div className="pointer-events-none absolute left-1/2 top-3 z-20 flex -translate-x-1/2 flex-wrap gap-2">
              {[
                {
                  key: 'avg',
                  label: 'AVG',
                  title: 'Precio Promedio',
                  color: '#2962ff',
                  active: showAvgLine,
                  toggle: () => setShowAvgLine(prev => !prev),
                },
                {
                  key: 'initial',
                  label: 'I/P',
                  title: 'Precio Inicial',
                  color: '#f97316',
                  active: showInitialLine,
                  toggle: () => setShowInitialLine(prev => !prev),
                },
                {
                  key: 'profit',
                  label: 'TGT',
                  title: 'Objetivo Ganancia',
                  color: '#22c55e',
                  active: showTargetLine,
                  toggle: () => setShowTargetLine(prev => !prev),
                },
              ].map(button => (
                <button
                  key={button.key}
                  type="button"
                  onClick={button.toggle}
                  className={`pointer-events-auto rounded-full border px-3 py-1 text-[11px] font-semibold shadow-md transition ${
                    button.active ? 'text-white' : 'text-[#a0a4b8] hover:bg-black/60'
                  }`}
                  style={
                    button.active
                      ? { backgroundColor: button.color, borderColor: button.color }
                      : { backgroundColor: 'rgba(0,0,0,0.4)', borderColor: 'rgba(255,255,255,0.15)' }
                  }
                  title={button.title}
                >
                  {button.label}
                </button>
              ))}
            </div>
            <PriceChartTV
              symbol={symbol}
              baseCost={baseCost}
              quantity={quantity}
              initialPrice={initialPrice}
              expectedNetProfit={expectedNetProfit}
              showAverageLine={showAvgLine}
              showInitialLine={showInitialLine}
              showTargetLine={showTargetLine}
              candles={chartCandles}
              volume={chartVolume}
              height={height}
              timeframe={timeframe}
              onTimeframeChange={next => setTimeframe(next)}
            />
          </div>
        </div>
      </div>
    </ModalPortal>
  );
}
