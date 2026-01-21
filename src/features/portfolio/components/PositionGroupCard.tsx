import { useState } from 'react';
import { TrendingUp, TrendingDown, Info } from 'lucide-react';
import type { PortfolioPosition, PortfolioValuation } from '../services/portfolio.api';
import { formatCurrency, formatNumber, formatPercent } from '../utils/formatting';
import { buildSparklineSeries } from '../utils/portfolioUtils';
import Sparkline from './Sparkline';
import PositionDetailsModal from './PositionDetailsModal'; // <-- Importa el nuevo modal
import AvgPriceChartModal from '@/components/AvgPriceChartModal';
import TradingViewWidget from './TradingViewWidget';

type PositionGroupCardProps = {
  group: {
    instrumentId: number;
    valuation: PortfolioValuation | undefined;
    positions: PortfolioPosition[];
  };
};

export default function PositionGroupCard({ group }: PositionGroupCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAvgChartOpen, setIsAvgChartOpen] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const valuation = group.valuation;
  const sparkData = valuation ? buildSparklineSeries(valuation) : [];
  
  const pnl = valuation?.unrealizedPnlVsBasis ?? 0;
  const pnlPercent = valuation?.adjustedCostBasis ? pnl / valuation.adjustedCostBasis : 0;
  const isProfitable = pnl >= 0;
  const pnlColor = isProfitable ? 'text-emerald-400' : 'text-rose-400';
  const symbol = valuation?.symbol ?? group.positions[0]?.symbol ?? '';
  const assetType = group.positions[0]?.assetType;
  const baseCost = valuation?.adjustedCostBasis ?? 0;
  const quantity = valuation?.shares ?? 0;
  const initialCost =
    typeof valuation?.stockCostOutflow === 'number'
      ? (valuation.stockCostOutflow / 100) * -1
      : 0;
  const initialPricePerShare = quantity > 0 ? initialCost / quantity : initialCost;
  const avgBasisPerShare = valuation?.avgBasisPerShare ?? 0;
  const expectedGrossProfit = valuation?.expectedGrossProfit ?? 0;
  const metrics = [
    { key: 'bc', label: 'B/C', title: 'Base Cost', value: formatCurrency(baseCost) },
    { key: 'ip', label: 'I/C', title: 'Initial Cost', value: formatCurrency(initialCost) },
    { key: 'vm', label: 'V/M', title: 'Market Value', value: formatCurrency(valuation?.marketValue ?? 0) },
    { key: 'q', label: 'Q', title: 'Quantity', value: formatNumber(quantity) },
    { key: 'be', label: 'B/E', title: 'Breakeven', value: formatCurrency(avgBasisPerShare) },
    { key: 'ep', label: 'E/P', title: 'Expected Profit', value: formatCurrency(expectedGrossProfit) },
  ];

  const openTradingView = (e: React.MouseEvent) => {
    e.stopPropagation(); // evita que se dispare el onClick del card
    if (!symbol) return;
    // abre TradingView en una pestaña nueva
    window.open(
      `https://www.tradingview.com/chart/?symbol=${encodeURIComponent(symbol)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        className="group relative flex w-full flex-col gap-4 overflow-hidden rounded-3xl border border-white/10 bg-gray-900/70 p-4 text-left shadow-xl backdrop-blur-xl transition-all hover:scale-[1.01] hover:bg-gray-900/80"
      >
        {/* Header: Símbolo y P/L */}
        <div className="flex w-full items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 ${pnlColor}`}>
              {isProfitable ? <TrendingUp className="h-6 w-6" /> : <TrendingDown className="h-6 w-6" />}
            </div>
            <button
              type="button"
              onClick={openTradingView}
              title="Abrir en TradingView"
              aria-label="Abrir en TradingView"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full 
                         bg-white/10 ring-1 ring-white/10 backdrop-blur-sm
                         transition hover:bg-white/10 hover:ring-white/20 active:scale-95"
            >
              <img
                src="/icons/tvicon.svg"
                alt="TradingView"
                className="h-5 w-5 opacity-70 transition-opacity group-hover:opacity-100"
              />
            </button>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setIsAvgChartOpen(true); }}
              title="Abrir Chart Promedio"
              aria-label="Abrir Chart Promedio"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/5
                         ring-1 ring-white/10 backdrop-blur-sm transition hover:bg-white/10 hover:ring-white/20 active:scale-95"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <img src="/icons/tv2.svg" alt="Chart Promedio" className="h-5 w-5 opacity-70 group-hover:opacity-100" />
            </button>
            <div>
              <h3 className="text-lg font-bold text-white">{valuation?.symbol ?? group.positions[0]?.symbol}</h3>
              <p className="text-xs font-medium text-gray-400 truncate max-w-[150px]">
                {valuation?.name ?? group.positions[0]?.name}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className={`text-lg font-bold ${pnlColor}`}>{formatCurrency(pnl)}</p>
            <p className={`text-xs font-medium ${pnlColor}`}>{formatPercent(pnlPercent)}</p>
          </div>
        </div>

        <div className="flex flex-col gap-4 md:flex-row">
          <div className="md:w-2/3">
            <div className="h-40 w-full overflow-hidden rounded-2xl border border-white/5 bg-black/10">
              {symbol ? (
                <TradingViewWidget symbol={symbol} assetType={assetType} />
              ) : (
                <div className="h-full w-full p-2 opacity-80 transition-opacity group-hover:opacity-100">
                  <Sparkline data={sparkData} />
                </div>
              )}
            </div>
          </div>
          <div className="md:w-1/3 grid h-full grid-cols-2 gap-3 text-xs text-gray-300">
            {metrics.map(metric => (
              <div key={metric.key} className="flex flex-col gap-1">
                <div className="relative flex items-center gap-1">
                  <span className="text-[#549de6] font-semibold tracking-wide">{metric.label}</span>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={event => {
                        event.stopPropagation();
                        setActiveTooltip(prev => (prev === metric.key ? null : metric.key));
                      }}
                      className="inline-flex items-center justify-center rounded-full p-[1px]"
                      aria-label={`Mostrar descripción de ${metric.title}`}
                    >
                      <Info className="h-3 w-3 text-[#549de6]" />
                    </button>
                    {activeTooltip === metric.key && (
                      <span className="pointer-events-none absolute left-1/2 top-full z-10 -translate-x-1/2 translate-y-1 rounded bg-black/80 px-[3px] py-[2px] text-[9px] text-white shadow-lg">
                        {metric.title}
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-sm font-semibold text-white">{metric.value}</p>
              </div>
            ))}
          </div>
        </div>
      </button>

      {/* Modal de Detalles */}
      <PositionDetailsModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        valuation={valuation}
        positions={group.positions}
      />
      <AvgPriceChartModal
        open={isAvgChartOpen}
        onClose={() => setIsAvgChartOpen(false)}
        symbol={symbol}
        baseCost={baseCost}
        quantity={quantity}
        initialPrice={initialCost}
        expectedNetProfit={valuation?.expectedNetProfit ?? 0}
        // candles={...} // cuando tengas tus velas, las pasas aquí
      />
    </>
  );
}
