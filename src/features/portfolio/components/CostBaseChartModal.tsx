import { useMemo, useState, useEffect } from 'react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
  ReferenceLine,
} from 'recharts';
import { X, Landmark } from 'lucide-react';
import type { PortfolioReportTotals, PortfolioValuation } from '../services/portfolio.api';
import { formatCurrency, formatPercent } from '../utils/formatting';

type CostBaseChartModalProps = {
  open: boolean;
  onClose: () => void;
  data: PortfolioValuation[];
  reportTotals: PortfolioReportTotals | null;
};

type CustomTooltipProps = {
  active?: boolean;
  payload?: any[];
  label?: string | number;
};

// Color para las barras de Costo Base
const COST_BASE_COLOR = '#f59e0b'; // Amber

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (active && payload?.length) {
    const data = payload[0].payload;
    return (
      <div className="rounded-xl border border-white/10 bg-gray-900/80 p-3 text-xs shadow-lg backdrop-blur-md">
        <p className="font-bold text-white">{label}</p>
        <p style={{ color: COST_BASE_COLOR }}>
          Costo Base: {formatCurrency(data.costBase)}
        </p>
        <p className="text-gray-400">
          Peso: {formatPercent(data.percent)}
        </p>
      </div>
    );
  }
  return null;
}

function ChartContent({
  data,
  reportTotals,
}: Omit<CostBaseChartModalProps, 'open' | 'onClose'>) {
  
  const chartData = useMemo(() => {
    const totalCostBase = reportTotals?.bookValueTotal || 1;
    
    // Ordenamos por Costo Base descendente para mejor visualización
    return [...data]
      .sort((a, b) => b.adjustedCostBasis - a.adjustedCostBasis)
      .map((item) => ({
        symbol: item.symbol,
        costBase: item.adjustedCostBasis,
        percent: item.adjustedCostBasis / totalCostBase,
      }));
  }, [data, reportTotals]);

  return (
    <>
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-500">
          <Landmark className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">Distribución del Costo Base</h2>
          <p className="text-sm text-gray-400">
            Total invertido ajustado: {formatCurrency(reportTotals?.bookValueTotal ?? 0)}
          </p>
        </div>
      </div>

      <div className="h-80 w-full rounded-3xl border border-white/10 bg-gray-900/80 p-4 pr-4 shadow-inner">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 0, left: 0, bottom: 5 }}>
            <XAxis dataKey="symbol" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} tickFormatter={value => formatCurrency(value)} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.1)' }} />
            <ReferenceLine y={0} stroke="#6b7280" strokeDasharray="4 4" />
            <Bar dataKey="costBase" name="Costo Base" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COST_BASE_COLOR} opacity={0.8 + (entry.percent * 0.2)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}

export function CostBaseChartPanel(props: Omit<CostBaseChartModalProps, 'open' | 'onClose'>) {
  return <ChartContent {...props} />;
}

export default function CostBaseChartModal(props: CostBaseChartModalProps) {
  const { open, onClose } = props;
  const [shouldRenderChart, setShouldRenderChart] = useState(false);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => setShouldRenderChart(true), 150);
      return () => clearTimeout(timer);
    } else {
      setShouldRenderChart(false);
    }
  }, [open]);

  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm transition-opacity duration-300 ease-in-out ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
    >
      <div
        onClick={e => e.stopPropagation()}
        className={`relative w-full max-w-4xl rounded-3xl border border-white/10 bg-gray-900/80 shadow-2xl transition-all duration-300 ease-in-out ${open ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-20 rounded-full p-2 text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="p-6 pt-8">
          {shouldRenderChart ? <ChartContent {...props} /> : <div className="h-[380px] w-full" />}
        </div>
      </div>
    </div>
  );
}
