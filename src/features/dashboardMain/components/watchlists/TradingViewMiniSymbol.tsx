import { memo, useEffect, useRef } from 'react';

type TradingViewMiniSymbolProps = {
  symbol: string;
  dateRange?: '1D' | '5D' | '1M' | '3M' | '6M' | '12M';
  locale?: string;
};

const TradingViewMiniSymbol = memo(function TradingViewMiniSymbol({
  symbol,
  dateRange = '1M',
  locale = 'en',
}: TradingViewMiniSymbolProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !containerRef.current) {
      return;
    }
    const root = containerRef.current;
    root.innerHTML = '';
    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-mini-symbol-overview.js';
    script.async = true;
    script.type = 'text/javascript';
    const payload = {
      symbol,
      chartOnly: false,
      dateRange,
      noTimeScale: false,
      colorTheme: 'dark',
      isTransparent: false,
      locale,
      width: '100%',
      autosize: true,
      height: '100%',
    };
    script.innerHTML = JSON.stringify(payload);
    root.appendChild(script);
    return () => {
      root.innerHTML = '';
    };
  }, [symbol, dateRange, locale]);

  return (
    <div className="tradingview-widget-container h-full w-full" ref={containerRef}>
      <div className="tradingview-widget-container__widget h-full w-full" />
    </div>
  );
});

export default TradingViewMiniSymbol;
