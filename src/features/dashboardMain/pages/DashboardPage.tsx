// En src/features/dashboardMain/pages/DashboardPage.tsx

import { useEffect, useMemo, useState } from 'react';
import { format, parseISO } from 'date-fns';
import clsx from 'clsx';
import { TickerTape } from '../components/TickerTape';
import { DASHBOARD_WIDGETS } from '../components/widgets/config';
import WatchlistPanel from '../components/watchlists/WatchlistPanel';
import { useWatchlists } from '../hooks/useWatchlists';
import PortfolioStatusWidget from '../components/widgets/PortfolioStatusWidget';
import { usePortfolioReport } from '../hooks/usePortfolioReport';
import { RadialCalendar } from '../components/calendar/RadialCalendar';
import { EconomicNewsWidget, mockEconomicEventsByDate, type EconomicEvent } from '../components/news/EconomicNewsWidget';
import { getOpenOptionExpirations } from '@/features/portfolio/services/portfolio.api';

import { useLoader } from '@/context/LoaderContext';

export default function DashboardPage() {
  const { startLoading, stopLoading } = useLoader();
  const [activeWidgetId, setActiveWidgetId] = useState<string>(
    () => DASHBOARD_WIDGETS[0]?.id ?? '',
  );

  // 1. Estado elevado para la watchlist activa
  const [activeWatchlistId, setActiveWatchlistId] = useState<string>('');
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<Date>(new Date());
  const [eventsByDate, setEventsByDate] = useState<Record<string, EconomicEvent[]>>(mockEconomicEventsByDate);

  // 2. Usar el hook aquí para obtener las listas
  const { lists, loading: watchlistsLoading } = useWatchlists();

  // 3. Efecto para inicializar la watchlist activa si no hay ninguna seleccionada
  useEffect(() => {
    if (!activeWatchlistId && lists.length > 0) {
      setActiveWatchlistId(lists[0].id);
    }
  }, [lists, activeWatchlistId]);

  // 4. Obtener la watchlist activa completa
  const activeWatchlist = useMemo(() => {
    return lists.find(list => list.id === activeWatchlistId);
  }, [lists, activeWatchlistId]);

  // 5. Preparar símbolos para TickerTape
  const tickerSymbols = useMemo(() => {
    if (!activeWatchlist || activeWatchlist.items.length === 0) {
      return [
        { proName: 'NASDAQ:AAPL', title: 'AAPL' },
        { proName: 'NASDAQ:TSLA', title: 'TSLA' },
        { proName: 'NASDAQ:NVDA', title: 'NVDA' },
        { proName: 'AMEX:SPY', title: 'SPY' },
        { proName: 'NASDAQ:QQQ', title: 'QQQ' },
      ];
    }
    return activeWatchlist.items.map(item => ({
      proName: item.symbol,
      title: item.symbol, // Puedes usar item.name si prefieres el nombre largo
    }));
  }, [activeWatchlist]);

  const activeWidget = useMemo(() => {
    return DASHBOARD_WIDGETS.find(widget => widget.id === activeWidgetId) ?? DASHBOARD_WIDGETS[0];
  }, [activeWidgetId]);

  const activePanel = useMemo(() => {
    if (!activeWidget) return null;
    const Component = activeWidget.component;
    return (
      <div
        id={`widget-panel-${activeWidget.id}`}
        role="tabpanel"
        aria-labelledby={`widget-tab-${activeWidget.id}`}
        className="h-full w-full"
      >
        <Component />
      </div>
    );
  }, [activeWidget]);

  const { report, loading: reportLoading, error: reportError } = usePortfolioReport();

  useEffect(() => {
    const isLoading = reportLoading || watchlistsLoading;

    if (isLoading) {
      startLoading('dashboard-content');
    } else {
      stopLoading('dashboard-content');
    }

    return () => {
      stopLoading('dashboard-content');
    };
  }, [reportLoading, watchlistsLoading, startLoading, stopLoading]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const expirations = await getOpenOptionExpirations();
        const grouped: Record<string, EconomicEvent[]> = {};

        expirations.forEach(exp => {
          const dateKey = format(parseISO(exp.expiry), 'yyyy-MM-dd');
          const event: EconomicEvent = {
            id: `exp-${exp.symbol}-${exp.expiry}-${exp.strike}`,
            title: `Venc. ${exp.symbol} ${exp.strike}`,
            source: exp.name,
            impact: 'medium',
            type: 'vencimiento',
          };
          (grouped[dateKey] = grouped[dateKey] ?? []).push(event);
        });

        if (mounted) {
          setEventsByDate(prev => {
            const next = { ...prev };
            Object.entries(grouped).forEach(([dateKey, list]) => {
              next[dateKey] = [...(next[dateKey] ?? []), ...list];
            });
            return next;
          });
        }
      } catch (error) {
        console.error('Error fetching open option expirations', error);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="mx-auto flex max-w-8xl flex-col gap-6">

      <div className="rounded-[24px] border border-white/5 bg-slate-950/60 p-2">
        <TickerTape
          symbols={tickerSymbols}
          displayMode="adaptive"
          key={activeWatchlistId}
        />
      </div>

      <div className="flex flex-col gap-5">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(300px,1.1fr)]">
          <PortfolioStatusWidget report={report} loading={reportLoading} error={reportError} />
          <RadialCalendar
            value={selectedCalendarDate}
            onChange={setSelectedCalendarDate}
            eventsByDate={eventsByDate}
          />
        </div>

        <WatchlistPanel
          className="rounded-[32px] border border-white/5 bg-slate-950/70 shadow-xl shadow-black/30 md:max-w-[800px]"
          activeId={activeWatchlistId}
          onActiveIdChange={setActiveWatchlistId}
        />
      </div>
    </div>
  );
}
