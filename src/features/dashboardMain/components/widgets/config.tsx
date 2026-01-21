import type { WatchlistInstrument } from '@/features/dashboardMain/services/watchlists.service';

import NewsTimelineWidget from './NewsTimelineWidget';
import EconomicCalendarWidget from './EconomicCalendarWidget';
import StockScreenerWidget from './StockScreenerWidget';
import StockHeatmapWidget from './StockHeatmapWidget';
import MarketOverviewWidget from './MarketOverviewWidget';
import type { ComponentType } from 'react';

export type DashboardWidgetDefinition = {
  id: string;
  title: string;
  subtitle?: string;
  tabLabel: string;
  component: ComponentType<Record<string, never>>;
};

const PANORAMA_BASE = Date.now();

const PANORAMA_SYMBOLS: WatchlistInstrument[] = [
  { id: 'spx', symbol: 'FOREXCOM:SPXUSD', name: 'S&P 500 Index', createdAt: PANORAMA_BASE },
  { id: 'nsx', symbol: 'FOREXCOM:NSXUSD', name: 'US 100 Cash CFD', createdAt: PANORAMA_BASE + 1 },
  { id: 'dji', symbol: 'FOREXCOM:DJI', name: 'Dow Jones Industrial Average', createdAt: PANORAMA_BASE + 2 },
  { id: 'nky', symbol: 'INDEX:NKY', name: 'Japan 225', createdAt: PANORAMA_BASE + 3 },
  { id: 'dax', symbol: 'INDEX:DEU40', name: 'DAX Index', createdAt: PANORAMA_BASE + 4 },
  { id: 'ukx', symbol: 'FOREXCOM:UKXGBP', name: 'FTSE 100 Index', createdAt: PANORAMA_BASE + 5 },
];

export const DASHBOARD_WIDGETS: DashboardWidgetDefinition[] = [
  {
    id: 'overview',
    title: 'Panorama del mercado',
    subtitle: 'Resumen multi-activo con indices, futuros, bonos y forex.',
    tabLabel: 'Panorama',
    component: () => (
      <MarketOverviewWidget title="Panorama global" type="indices" items={PANORAMA_SYMBOLS} />
    ),
  },
  {
    id: 'news',
    title: 'Noticias destacadas',
    subtitle: 'Titulares globales en tiempo real',
    tabLabel: 'Noticias',
    component: NewsTimelineWidget,
  },
  {
    id: 'calendar',
    title: 'Calendario economico',
    subtitle: 'Eventos macro con impacto esperado',
    tabLabel: 'Calendario',
    component: EconomicCalendarWidget,
  },
  {
    id: 'screener',
    title: 'Stock Screener',
    subtitle: 'Acciones mas capitalizadas del mercado americano',
    tabLabel: 'Screener',
    component: StockScreenerWidget,
  },
  {
    id: 'heatmap',
    title: 'Heatmap sectorial',
    subtitle: 'Comportamiento del S&P 500 por sector',
    tabLabel: 'Heatmap',
    component: StockHeatmapWidget,
  },
];
