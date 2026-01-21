// En: src/features/portfolio/components/MarketValueChartModal.tsx

import { useMemo, useState, useEffect } from 'react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';
import { X, Wallet } from 'lucide-react';
import type { PortfolioValuation } from '../services/portfolio.api';
import { formatCurrency, formatPercent } from '../utils/formatting';

// --- Definición de tipos ---
type MarketValueChartModalProps = {
  open: boolean;
  onClose: () => void;
  data: PortfolioValuation[];
};

type CustomTooltipProps = {
  active?: boolean;
  payload?: any[];
  label?: string | number;
};

// --- Colores ---
const COLORS = {
  marketValue: '#38bdf8', // Azul
  costBase: '#f59e0b', // Naranja
};

// --- Componente de Tooltip ---
function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (active && payload?.length) {
    const marketValue = payload.find(p => p.dataKey === 'marketValue')?.value ?? 0;
    const costBase = payload.find(p => p.dataKey === 'adjustedCostBasis')?.value ?? 0;
    const pnl = marketValue - costBase;

    return (
      <div className="rounded-xl border border-white/10 bg-gray-900/80 p-3 text-xs shadow-lg backdrop-blur-md">
        <p className="font-bold text-white">{label}</p>
        <p style={{ color: COLORS.marketValue }}>
          Valor Mercado: {formatCurrency(marketValue)}
        </p>
        <p style={{ color: COLORS.costBase }}>
          Costo Base: {formatCurrency(costBase)}
        </p>
        <p className={`font-semibold ${pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
          P/L: {formatCurrency(pnl)}
        </p>
      </div>
    );
  }
  return null;
}

// --- Componente de Gráfico ---
function ChartContent({ data }: Omit<MarketValueChartModalProps, 'open' | 'onClose'>) {
  
  // Ordena por el valor de mercado más alto
  const chartData = useMemo(() => {
    return [...data].sort((a, b) => (b.marketValue ?? 0) - (a.marketValue ?? 0));
  }, [data]);

  return (
    <>
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/20 text-sky-400">
          <Wallet className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">Valor de Mercado vs. Costo Base por Activo</h2>
          <p className="text-sm text-gray-400">
            Comparativa de lo que valen tus activos hoy (Valor Mercado) contra lo que pagaste (Costo Base).
          </p>
        </div>
      </div>

      <div className="h-80 w-full rounded-3xl border border-white/10 bg-gray-900/80 p-4 pr-4 shadow-inner">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 0, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="symbol" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} tickFormatter={value => formatCurrency(value)} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.1)' }} />
            <Legend />
            
            {/* Las barras AGRUPADAS */}
            <Bar dataKey="marketValue" name="Valor de Mercado" fill={COLORS.marketValue} radius={[4, 4, 0, 0]} />
            <Bar dataKey="adjustedCostBasis" name="Costo Base" fill={COLORS.costBase} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}

export function MarketValueChartPanel(props: Omit<MarketValueChartModalProps, 'open' | 'onClose'>) {
  return <ChartContent {...props} />;
}

// --- Componente Principal del Modal ---
export default function MarketValueChartModal(props: MarketValueChartModalProps) {
  const { open, onClose } = props;
  
  // Arreglo para el bug de recharts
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
