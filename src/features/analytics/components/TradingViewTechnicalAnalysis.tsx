import { useEffect, useMemo, useRef } from 'react';

type TradingViewTechnicalAnalysisProps = {
  tvSymbol: string;
  width?: number | string;
  height?: number | string;
  locale?: 'en' | 'es' | 'pt' | 'fr' | 'de';
  colorTheme?: 'light' | 'dark';
  interval?: '1m' | '5m' | '15m' | '1h' | '4h' | '1D' | '1W' | '1M';
  displayMode?: 'single' | 'multiple';
  isTransparent?: boolean;
  showIntervalTabs?: boolean;
  disableInterval?: boolean;
  containerClassName?: string;
};

function resolveTheme(explicit?: 'light' | 'dark'): 'light' | 'dark' {
  if (explicit) return explicit;
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
    return 'dark';
  }
  return 'light';
}

function normalizeSize(value: number | string | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === 'number' ? `${value}` : value;
}

export default function TradingViewTechnicalAnalysis({
  tvSymbol,
  width = '100%',
  height = 450,
  locale = 'en',
  colorTheme,
  interval = '1D',
  displayMode = 'multiple',
  isTransparent = false,
  showIntervalTabs = true,
  disableInterval = false,
  containerClassName = '',
}: TradingViewTechnicalAnalysisProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const theme = useMemo(() => resolveTheme(colorTheme), [colorTheme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !tvSymbol || typeof window === 'undefined') return;

    container.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-technical-analysis.js';
    script.type = 'text/javascript';
    script.async = true;

    const config: Record<string, string | boolean> = {
      colorTheme: theme,
      displayMode,
      isTransparent,
      locale,
      symbol: tvSymbol,
      interval,
      showIntervalTabs,
      disableInterval,
    };

    const normalizedWidth = normalizeSize(width);
    if (normalizedWidth) config.width = normalizedWidth;
    const normalizedHeight = normalizeSize(height);
    if (normalizedHeight) config.height = normalizedHeight;

    script.innerHTML = JSON.stringify(config);
    container.appendChild(script);

    return () => {
      container.innerHTML = '';
    };
  }, [tvSymbol, width, height, locale, theme, interval, displayMode, isTransparent, showIntervalTabs, disableInterval]);

  if (!tvSymbol) return null;

  return (
    <div className={['tradingview-widget-container', containerClassName].filter(Boolean).join(' ')}>
      <div ref={containerRef} className="tradingview-widget-container__widget" />
      <div className="hidden">
        <a href="https://www.tradingview.com" rel="noopener noreferrer" target="_blank">
          TradingView
        </a>
      </div>
    </div>
  );
}
