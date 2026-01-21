import {
  AlertTriangle,
  Clock3,
  Landmark,
  Layers,
  LineChart,
  TrendingUp,
  Trophy,
  Wallet,
} from 'lucide-react';

import type { PortfolioReportInsights, PortfolioReportTotals } from '@/features/portfolio/services/portfolio.api';
import { formatCurrency, formatNumber } from '@/features/portfolio/utils/formatting';

type LucideIcon = typeof Wallet;

export type MetricAccent = 'primary' | 'emerald' | 'amber' | 'rose';

export type DashboardMetricCard = {
  key: string;
  title: string;
  value: string;
  hint: string;
  accent: MetricAccent;
  icon: LucideIcon;
};

type BuildMetricCardsParams = {
  totals?: PortfolioReportTotals | null;
  insights?: PortfolioReportInsights;
  freeForOptions: number;
  expiringSoonCount: number;
};

function formatBestPerformance(insights?: PortfolioReportInsights): string {
  const bestPerformance = insights?.bestPerformance;
  if (!bestPerformance) return 'Sin datos';
  return `${bestPerformance.symbol} · ${formatCurrency(bestPerformance.metricValue ?? 0)}`;
}

function formatMostRisky(insights?: PortfolioReportInsights): {
  value: string;
  hint: string;
  accent: MetricAccent;
} {
  const mostRisky = insights?.mostRisky;
  if (!mostRisky) {
    return {
      value: 'Sin datos',
      hint: 'Sin metricas disponibles',
      accent: 'rose',
    };
  }

  const value = `${mostRisky.symbol} · ${formatCurrency(mostRisky.metricValue ?? 0)}`;
  const hint = mostRisky.metricName
    ? `Metrica: ${mostRisky.metricName.replace(/_/g, ' ')}`
    : 'Sin metricas disponibles';
  const accent: MetricAccent = (mostRisky.metricValue ?? 0) >= 0 ? 'amber' : 'rose';

  return { value, hint, accent };
}

export function buildDashboardMetricCards({
  totals,
  insights,
  freeForOptions,
  expiringSoonCount,
}: BuildMetricCardsParams): DashboardMetricCard[] {
  const bestPerformanceValue = formatBestPerformance(insights);
  const mostRiskyData = formatMostRisky(insights);

  return [
    {
      key: 'pnl',
      title: 'P/L No Realizado',
      value: formatCurrency(totals?.unrealizedPnlTotalVsBasis ?? 0),
      hint: 'Ganancia/Pérdida actual vs costo base ajustado',
      accent: (totals?.unrealizedPnlTotalVsBasis ?? 0) >= 0 ? 'emerald' : 'rose',
      icon: TrendingUp,
    },
    {
      key: 'marketValue',
      title: 'Valor de Mercado',
      value: formatCurrency(totals?.marketValueTotal ?? 0),
      hint: 'Valor actual de todas las posiciones abiertas',
      accent: 'primary',
      icon: Wallet,
    },
    {
      key: 'costBase',
      title: 'Costo Base Total',
      value: formatCurrency(totals?.bookValueTotal ?? 0),
      hint: 'Capital total invertido (costo ajustado)',
      accent: 'amber',
      icon: Landmark,
    },
    {
      key: 'bestPerformance',
      title: 'Mayor Potencial (Opciones)',
      value: bestPerformanceValue,
      hint: 'Mejor expected net profit del portafolio',
      accent: 'primary',
      icon: Trophy,
    },
    {
      key: 'mostRisky',
      title: 'Stock mas en riesgo',
      value: mostRiskyData.value,
      hint: mostRiskyData.hint,
      accent: mostRiskyData.accent,
      icon: AlertTriangle,
    },
    {
      key: 'freeOptions',
      title: 'Activos listos para CC',
      value: formatNumber(freeForOptions, 0),
      hint: 'Posiciones libres para vender calls cubiertos',
      accent: 'emerald',
      icon: Layers,
    },
    {
      key: 'expiringSoon',
      title: 'Expiran esta semana',
      value: formatNumber(expiringSoonCount, 0),
      hint: 'Contratos con vencimiento <= 7 dias',
      accent: 'amber',
      icon: Clock3,
    },
    {
      key: 'netLiq',
      title: 'Net Liq',
      value: formatCurrency(totals?.possibleGrossTotal ?? 0),
      hint: 'Valor liquido potencial con operaciones actuales',
      accent: 'primary',
      icon: LineChart,
    },
  ];
}
