import { memo, useEffect, useRef } from 'react';

const SCRIPT_SRC = 'https://s3.tradingview.com/external-embedding/embed-widget-screener.js';

export default memo(function StockScreenerWidget() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = '';

    const script = document.createElement('script');
    script.src = SCRIPT_SRC;
    script.type = 'text/javascript';
    script.async = true;
    script.innerHTML = JSON.stringify({
      market: 'america',
      showToolbar: true,
      defaultColumn: 'overview',
      defaultScreen: 'most_capitalized',
      isTransparent: false,
      locale: 'en',
      colorTheme: 'dark',
      width: '100%',
      height: '100%',
    });

    container.appendChild(script);

    return () => {
      container.innerHTML = '';
    };
  }, []);

  return (
    <div ref={containerRef} className="tradingview-widget-container h-full">
      <div className="tradingview-widget-container__widget h-full" />
      <div className="tradingview-widget-copyright">
        <a href="https://www.tradingview.com/screener/" rel="noopener nofollow" target="_blank">
          <span className="blue-text">Stock Screener</span>
        </a>
        <span className="trademark"> by TradingView</span>
      </div>
    </div>
  );
});
