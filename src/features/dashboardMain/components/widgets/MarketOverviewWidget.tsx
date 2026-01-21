import { memo, useEffect, useMemo, useRef } from 'react';

import type {
  WatchlistInstrument,
  WatchlistType,
} from '@/features/dashboardMain/services/watchlists.service';

const SCRIPT_SRC = 'https://s3.tradingview.com/external-embedding/embed-widget-market-overview.js';

type Props = {
  title: string;
  type: WatchlistType;
  items: WatchlistInstrument[];
};

function toWidgetSymbol(item: WatchlistInstrument) {
  const symbol = item.symbol.trim();
  const display = item.name?.trim();

  if (!symbol) return null;

  const payload: Record<string, string> = { s: symbol };
  if (display) payload.d = display;
  if (item.logoId) payload.logoid = item.logoId;
  if (item.currencyLogoId) payload['currency-logoid'] = item.currencyLogoId;

  return payload;
}

export default memo(function MarketOverviewWidget({ title, type, items }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  const configJson = useMemo(() => {
    const userSymbols = items
      .slice(0, 30)
      .map(toWidgetSymbol)
      .filter((entry): entry is Record<string, string> => Boolean(entry));

    const watchlistTab = {
      title,
      originalTitle: title,
      symbols: userSymbols,
    };

    // ✅ Solo tu watchlist, sin pestaña de índices
    const tabs = [watchlistTab];

    const config = {
      colorTheme: 'dark',
      dateRange: '12M',
      locale: 'en',
      largeChartUrl: '',
      isTransparent: false,
      showFloatingTooltip: false,
      plotLineColorGrowing: 'rgba(41, 98, 255, 1)',
      plotLineColorFalling: 'rgba(41, 98, 255, 1)',
      gridLineColor: 'rgba(240, 243, 250, 0)',
      scaleFontColor: '#DBDBDB',
      belowLineFillColorGrowing: 'rgba(41, 98, 255, 0.12)',
      belowLineFillColorFalling: 'rgba(41, 98, 255, 0.12)',
      belowLineFillColorGrowingBottom: 'rgba(41, 98, 255, 0)',
      belowLineFillColorFallingBottom: 'rgba(41, 98, 255, 0)',
      symbolActiveColor: 'rgba(41, 98, 255, 0.12)',
      tabs,
      support_host: 'https://www.tradingview.com',
      backgroundColor: '#0f0f0f',
      width: '100%',
      height: '100%',
      showSymbolLogo: true,
      showChart: true,
    };

    return JSON.stringify(config);
  }, [items, title, type]);

 useEffect(() => {
  const parent = containerRef.current;
  if (!parent) return;

  // Este div DEBE existir en tu JSX
  const host = parent.querySelector<HTMLDivElement>('.tradingview-widget-container__widget');
  if (!host) return;

  // 1) No montes el widget si la config no trae símbolos
  try {
    const parsed = JSON.parse(configJson);
    const symbols = parsed?.tabs?.[0]?.symbols;
    if (!Array.isArray(symbols) || symbols.length === 0) {
      host.innerHTML = ''; // limpia visual si antes hubo algo
      return;
    }
  } catch {
    host.innerHTML = '';
    return;
  }

  // 2) Quita cualquier script previo del widget (evita múltiple montaje)
  parent.querySelectorAll('script[data-tv-widget="market-overview"]').forEach(s => s.remove());

  // 3) Limpia SOLO el host (NO borres el parent!)
  host.innerHTML = '';

  // 4) Inyecta el script con la config
  const script = document.createElement('script');
  script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-market-overview.js';
  script.type = 'text/javascript';
  script.async = true;
  script.setAttribute('data-tv-widget', 'market-overview');
  script.innerHTML = configJson;

  // El script va colgado del contenedor padre, conservando el host
  parent.appendChild(script);

  // 5) Cleanup fino
  return () => {
    script.remove();     // quita el script inyectado
    host.innerHTML = ''; // quita el HTML que inyectó TradingView
  };
}, [configJson]);


  return (
    <div ref={containerRef} className="tradingview-widget-container h-full">
      <div className="tradingview-widget-container__widget h-full" />
    </div>
  );
});
