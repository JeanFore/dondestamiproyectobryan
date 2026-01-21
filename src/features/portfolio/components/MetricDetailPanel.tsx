import type {
  ExpiringOption,
  PortfolioReportInsights,
  PortfolioReportTotals,
  PortfolioValuation,
} from '@/features/portfolio/services/portfolio.api';
import { formatCurrency, formatDate, formatNumber } from '@/features/portfolio/utils/formatting';
import { PnlChartPanel } from '@/features/portfolio/components/PnlChartModal';
import { MarketValueChartPanel } from '@/features/portfolio/components/MarketValueChartModal';
import { CostBaseChartPanel } from '@/features/portfolio/components/CostBaseChartModal';
import { PotentialChartPanel } from '@/features/portfolio/components/PotentialChartModal';

type MetricDetailPanelProps = {
  metricKey: string | null;
  totals?: PortfolioReportTotals;
  insights?: PortfolioReportInsights;
  valuations: PortfolioValuation[];
  expiringOptions: ExpiringOption[];
  freeForOptions: number;
  expiringSoonCount: number;
  startingBalance: number;
};

const METRIC_COPY: Record<
  string,
  { title: string; description: string }
> = {
  pnl: {
    title: 'P/L No Realizado',
    description: 'Compara la ganancia actual contra diferentes costos base.',
  },
  marketValue: {
    title: 'Valor de Mercado',
    description: 'Distribución de tus posiciones más relevantes.',
  },
  costBase: {
    title: 'Costo Base Total',
    description: 'Revisa cuánto capital está comprometido.',
  },
  bestPerformance: {
    title: 'Mayor Potencial',
    description: 'Oportunidades con mejor expected net profit.',
  },
  mostRisky: {
    title: 'Stock más en riesgo',
    description: 'Posiciones que requieren atención inmediata.',
  },
  freeOptions: {
    title: 'Activos listos para CC',
    description: 'Posiciones con suficiente flotante para vender calls cubiertos.',
  },
  expiringSoon: {
    title: 'Expiran esta semana',
    description: 'Contratos que vencen pronto para planificar tus rolls.',
  },
  netLiq: {
    title: 'Net Liq',
    description: 'Panorama de liquidez potencial del portafolio.',
  },
};

export default function MetricDetailPanel({
  metricKey,
  totals,
  insights,
  valuations,
  expiringOptions,
  freeForOptions,
  expiringSoonCount,
  startingBalance,
}: MetricDetailPanelProps) {
  if (!metricKey) {
    return null;
  }

  const meta = METRIC_COPY[metricKey] ?? {
    title: 'Detalle',
    description: 'Selecciona una métrica para ver el detalle.',
  };

  return (
    <div className="rounded-3xl border border-border/60 bg-card/70 p-6 shadow-inner">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Vista dinámica
          </p>
          <h3 className="text-2xl font-semibold text-white">{meta.title}</h3>
          <p className="text-sm text-muted-foreground">{meta.description}</p>
        </div>
      </div>
      <div className="mt-1 max-h-[calc(100vh-360px)] overflow-y-auto pr-1">
        {renderMetricContent({
          metricKey,
          totals,
          insights,
          valuations,
          expiringOptions,
          freeForOptions,
          expiringSoonCount,
          startingBalance,
        })}
      </div>
    </div>
  );
}

type RenderContentParams = MetricDetailPanelProps & { metricKey: string };

function renderMetricContent({
  metricKey,
  totals,
  insights,
  valuations,
  expiringOptions,
  freeForOptions,
  expiringSoonCount,
  startingBalance,
}: RenderContentParams) {
  switch (metricKey) {
    case 'pnl':
      return renderPnlContent(totals, valuations, startingBalance);
    case 'marketValue':
      return renderMarketValueContent(totals, valuations);
    case 'costBase':
      return renderCostBaseContent(totals, valuations);
    case 'bestPerformance':
      return renderBestPerformanceContent(insights, valuations);
    case 'mostRisky':
      return renderMostRiskyContent(insights, valuations);
    case 'freeOptions':
      return renderFreeOptionsContent(freeForOptions, valuations);
    case 'expiringSoon':
      return renderExpiringContent(expiringSoonCount, expiringOptions);
    case 'netLiq':
      return renderNetLiqContent(totals, startingBalance);
    default:
      return <p className="text-sm text-muted-foreground">Selecciona una métrica para ver detalles.</p>;
  }
}

function renderPnlContent(
  totals: PortfolioReportTotals | undefined,
  valuations: PortfolioValuation[] = [],
  startingBalance?: number,
) {
  const winners = getTopValuations(valuations, v => v.unrealizedPnlVsBasis ?? 0, 3, 'desc').filter(
    item => (item.unrealizedPnlVsBasis ?? 0) > 0,
  );
  const losers = getTopValuations(valuations, v => v.unrealizedPnlVsBasis ?? 0, 3, 'asc').filter(
    item => (item.unrealizedPnlVsBasis ?? 0) < 0,
  );

  return (
    <div className="space-y-4">
      <PnlChartPanel
        data={valuations}
        reportTotals={totals ?? null}
        startingBalance={startingBalance ?? 0}
      />
    </div>
  );
}

function renderMarketValueContent(totals?: PortfolioReportTotals, valuations: PortfolioValuation[] = []) {
  const topHoldings = getTopValuations(valuations, v => v.marketValue ?? 0, 5, 'desc');

  return (
    <div className="space-y-6">
      <MarketValueChartPanel data={valuations} />
      
    </div>
  );
}

function renderCostBaseContent(totals?: PortfolioReportTotals, valuations: PortfolioValuation[] = []) {
  const heaviest = getTopValuations(valuations, v => v.adjustedCostBasis ?? 0, 5, 'desc');

  return (
    <div className="space-y-6">
      <CostBaseChartPanel data={valuations} reportTotals={totals ?? null} />
      
    </div>
  );
}

function renderBestPerformanceContent(insights?: PortfolioReportInsights, valuations: PortfolioValuation[] = []) {
  const bestInsight = insights?.bestPerformance;
  const topNet = getTopValuations(valuations, v => v.expectedNetProfit ?? 0, 5, 'desc').filter(
    item => (item.expectedNetProfit ?? 0) > 0,
  );

  return (
    <div className="space-y-6">
      <PotentialChartPanel data={valuations} />
      
    </div>
  );
}

function renderMostRiskyContent(insights?: PortfolioReportInsights, valuations: PortfolioValuation[] = []) {
  const mostRiskyInsight = insights?.mostRisky;
  const riskyPositions = getTopValuations(valuations, v => v.expectedNetProfit ?? 0, 5, 'asc').filter(
    item => (item.expectedNetProfit ?? 0) < 0,
  );

  return (
    <div className="space-y-6">
      {mostRiskyInsight ? (
        <div className="rounded-2xl border border-rose-400/40 bg-rose-500/10 p-4">
          <p className="text-xs uppercase tracking-wide text-rose-400">Más riesgoso</p>
          <p className="text-lg font-semibold text-white">
            {mostRiskyInsight.symbol} · {formatCurrency(mostRiskyInsight.metricValue ?? 0)}
          </p>
          <p className="text-sm text-muted-foreground">{mostRiskyInsight.name}</p>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Sin posiciones críticas.</p>
      )}
      
    </div>
  );
}

function renderFreeOptionsContent(freeForOptions: number, valuations: PortfolioValuation[] = []) {
  const candidates = valuations
    .filter(item => (item.shares ?? 0) >= 100)
    .sort((a, b) => (b.shares ?? 0) - (a.shares ?? 0))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      
    </div>
  );
}

function renderExpiringContent(expiringSoonCount: number, expiringOptions: ExpiringOption[] = []) {
  return (
    <div className="space-y-6">
      
    </div>
  );
}

function renderNetLiqContent(totals?: PortfolioReportTotals, startingBalance?: number) {
  return (
    <div className="space-y-6">
      <StatRow
        stats={[
          {
            label: 'Net Liq estimado',
            value: formatCurrency(totals?.possibleGrossTotal ?? 0),
          },
          {
            label: 'Valor mercado',
            value: formatCurrency(totals?.marketValueTotal ?? 0),
          },
          {
            label: 'Valor asignación',
            value: formatCurrency(totals?.assignmentValueTotal ?? 0),
          },
          {
            label: 'Capital inicial',
            value: formatCurrency(startingBalance ?? 0),
          },
        ]}
      />
      <p className="text-sm text-muted-foreground">
        La liquidez potencial considera el cashflow posible al ejecutar todas las asignaciones activas.
      </p>
    </div>
  );
}

type Stat = {
  label: string;
  value: string;
  hint?: string;
};

function StatRow({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      
    </div>
  );
}

type ValuationListProps = {
  title: string;
  emptyLabel: string;
  items: PortfolioValuation[];
  formatter: (item: PortfolioValuation) => string;
};

function ValuationList({ title, emptyLabel, items, formatter }: ValuationListProps) {
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{title}</p>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyLabel}</p>
      ) : (
        <div className="space-y-2">
          {items.map(item => (
            <div
              key={item.instrumentId}
              className="flex items-center justify-between rounded-2xl border border-border/40 bg-background/60 px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold text-white">{item.symbol}</p>
                <p className="text-xs text-muted-foreground">{item.name}</p>
              </div>
              <span className="text-sm font-semibold text-white">{formatter(item)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function getTopValuations(
  valuations: PortfolioValuation[],
  selector: (item: PortfolioValuation) => number,
  take: number,
  direction: 'asc' | 'desc',
): PortfolioValuation[] {
  return [...valuations]
    .filter(item => Number.isFinite(selector(item)))
    .sort((a, b) => {
      const valueA = selector(a);
      const valueB = selector(b);
      return direction === 'desc' ? valueB - valueA : valueA - valueB;
    })
    .slice(0, take);
}
