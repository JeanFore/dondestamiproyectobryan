import type { PortfolioReport } from '@/features/portfolio/services/portfolio.api';
import { formatCurrency, formatPercent } from '@/features/portfolio/utils/formatting';
import { PieChart, pieArcLabelClasses } from '@mui/x-charts/PieChart';
import { useDrawingArea } from '@mui/x-charts/hooks';
import { styled } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';
import { chartsTooltipClasses } from '@mui/x-charts';
import { PortfolioPieChart } from './PortfolioPieChart';

const formatCurrencyCompact = (value: number) => {
  const abs = Math.abs(value);

  if (abs >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)} B`;
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1)} M`;
  if (abs >= 1_000) return `${(value / 1_000).toFixed(1)} K`;

  return formatCurrency(value); // para valores pequeños
};

type PortfolioStatusWidgetProps = {
  report: PortfolioReport | null;
  loading?: boolean;
  error?: string | null;
};

const formatChangeClass = (value: number) =>
  value >= 0 ? 'text-emerald-400' : 'text-rose-400';

const CenterText = styled('text')(({ theme }: { theme: Theme }) => ({
  fill: theme.palette.mode === 'dark' ? '#fff' : '#0f172a',
  textAnchor: 'middle',
  dominantBaseline: 'central',
  fontWeight: 600,
  fontSize: 16,
}));

function PieCenterLabel({ grossValue }: { grossValue: number }) {
  const { width, height, left, top } = useDrawingArea();
  const x = left + width / 2;
  const y = top + height / 2;
  const compact = formatCurrencyCompact(grossValue);

  return (
    <CenterText x={x} y={y}>
      <tspan x={x} dy="-0.4em" fontSize={11} opacity={0.8}>
        Gross Portfolio
      </tspan>
      <tspan x={x} dy="1.2em" fontSize={18}>
        {compact}
      </tspan>
    </CenterText>
  );
}

export default function PortfolioStatusWidget({ report, loading, error }: PortfolioStatusWidgetProps) {
  const totals = report?.totals;
  const marketValue = totals?.marketValueTotal ?? 0;
  const bookValue = totals?.bookValueTotal ?? 0;
  const netProfit = totals?.netProfitTotal ?? 0;
  const unrealized = totals?.unrealizedPnlTotalVsBasis ?? 0;
  const deposits = report?.depositsTotal ?? 0;
  const pnlVsDeposits = report?.pnlVsDeposits ?? 0;

  const grossValue = Math.max(bookValue + (totals?.potentialProfitTotal ?? 0), 0);
  const realizedPotential = Math.max((totals?.potentialProfitTotal ?? 0) - unrealized, 0);
  const middleRingData = [
    { id: 'book', label: 'Book', value: bookValue, color: '#38bdf8' },
    { id: 'realized', label: 'Profit', value: realizedPotential, color: '#a78bfa' },
    { id: 'unrealized', label: 'Unrealized', value: Math.max(unrealized, 0), color: '#fbbf24' },
  ].filter(segment => segment.value > 0);

  const holdingsData =
    report?.items
      ?.filter(item => !item.isClosedPosition)
      .filter(item => (item.marketValue ?? 0) > 0)
      .sort((a, b) => (b.marketValue ?? 0) - (a.marketValue ?? 0))
      .map((item, index) => ({
        id: item.instrumentId,
        label: item.symbol,
        value: item.marketValue ?? 0,
        color: ['#00BB2C', '#34d399', '#fb7185', '#fbbf24', '#c084fc', '#73A6AD', '#5949B6', '#981974', '#982219'][index % 9],
      })) ?? [];

  return (
    <section className="h-full rounded-[32px] border border-white/5 bg-gradient-to-br from-slate-950/80 to-slate-900/60 p-5 text-slate-100 shadow-xl shadow-black/30">
      <div className="flex flex-col gap-5 lg:flex-row">
        <div className="flex flex-1 flex-col gap-2">
          <header>
            <p className="text-[11px] uppercase tracking-[0.3em] text-slate-400">
              Estado del Portafolio
            </p>
            <h2 className="text-2xl font-semibold text-white">
              {loading ? 'Cargando...' : formatCurrency(marketValue)}
            </h2>
            <p className={`text-xs font-semibold ${formatChangeClass(unrealized)}`}>
              {formatCurrency(unrealized)} ({formatPercent(marketValue ? unrealized / marketValue : 0)})
            </p>
          </header>

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div className="grid gap-2 sm:grid-cols-2">
            {[
              { label: 'Valor Mercado', value: formatCurrency(marketValue) },
              { label: 'Libro Total', value: formatCurrency(bookValue) },
              { label: 'Utilidad Neta', value: formatCurrency(netProfit), tone: formatChangeClass(netProfit) },
              { label: 'Depósitos', value: formatCurrency(deposits) },
            ].map(metric => (
              <div
                key={metric.label}
                className="rounded-2xl border border-white/5 bg-white/5 px-4 py-3"
              >
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-400">{metric.label}</p>
                <p className={`text-lg font-semibold ${metric.tone ?? 'text-white'}`}>{metric.value}</p>
              </div>
            ))}
          </div>

          <div className="rounded-3xl border border-white/5 bg-white/5 px-4 py-3">
            <p className="text-[11px] uppercase tracking-[0.2em] text-slate-400">PnL vs Depósitos</p>
            <div className="flex items-baseline gap-2">
              <p className={`text-2xl font-semibold ${formatChangeClass(pnlVsDeposits)}`}>
                {formatCurrency(pnlVsDeposits)}
              </p>
              <span className="text-xs text-slate-400">
                {deposits ? formatPercent(pnlVsDeposits / deposits) : '0%'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex w-full max-w-sm flex-col items-center rounded-[28px] border border-white/5 bg-slate-950/50 p-4">
          <PortfolioPieChart
            grossValue={grossValue}
            middleRingData={middleRingData}
            holdingsData={holdingsData}
          />
        </div>
      </div>
    </section>
  );
}
