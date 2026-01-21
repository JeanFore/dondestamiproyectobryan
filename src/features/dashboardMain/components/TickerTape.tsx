import React, { useEffect, useMemo, useRef } from 'react';

type TVSymbol = { proName: string; title?: string } | { description: string; proName: string };

export type TickerTapeProps = {
  symbols?: TVSymbol[];
  locale?: 'en' | 'es' | 'pt' | 'fr' | 'de';
  transparent?: boolean;
  displayMode?: 'compact' | 'regular' | 'adaptive';
};

function getTheme(): 'dark' | 'light' {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'dark';
}

export const TickerTape: React.FC<TickerTapeProps> = ({
  symbols,
  locale = 'en',
  transparent = false,
  displayMode = 'regular',
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const theme = getTheme();

  const _symbols = useMemo<TVSymbol[]>(
    () =>
      symbols ?? [
        { proName: 'AMEX:SPY', title: 'SPY' },
        { proName: 'NASDAQ:QQQ', title: 'QQQ' },
        { proName: 'NASDAQ:AAPL', title: 'AAPL' },
        { proName: 'NASDAQ:TSLA', title: 'TSLA' },
        { proName: 'NASDAQ:BITF', title: 'BITF' },
        { proName: 'NYSE:NU', title: 'Nu' },
        { proName: 'NASDAQ:DNUT', title: 'DNUT' },
      ],
    [symbols]
  );

  useEffect(() => {
    const container = wrapRef.current;
    if (!container) return;
    container.innerHTML = ''; // evita duplicados

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js';
    script.type = 'text/javascript';
    script.async = true;
    script.innerHTML = JSON.stringify({
      symbols: _symbols,
      showSymbolLogo: true,
      isTransparent: transparent,
      displayMode,
      colorTheme: theme,
      locale,
    });
    container.appendChild(script);

    return () => { container.innerHTML = ''; };
  }, [_symbols, locale, transparent, displayMode, theme]);

  return (
    <div className="ticker-wrap">
      <div
        ref={wrapRef}
        className="rounded-[24px] border border-white/10 bg-slate-950/60 shadow-inner shadow-black/30 overflow-hidden"
      />
    </div>
  );
};
