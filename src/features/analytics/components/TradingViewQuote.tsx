import { useEffect, useRef } from 'react';

type TradingViewQuoteProps = {
  tvSymbol: string;
  width?: number | string;
  height?: number | string;
  locale?: 'en' | 'es' | 'pt' | 'fr' | 'de';
  dateRange?: '1D' | '1W' | '1M' | '3M' | '6M' | '12M';
  colorTheme?: 'light' | 'dark';
  isTransparent?: boolean;
  containerClassName?: string;
  chartOnly?: boolean;
  noTimeScale?: boolean;
};

function resolveTheme(explicit?: 'light' | 'dark'): 'light' | 'dark' {
  if (explicit) return explicit;
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
    return 'dark';
  }
  return 'light';
}

function normalizeSize(value: number | string | undefined, fallback: number): number | string {
  return value ?? fallback;
}

export default function TradingViewQuote({
  tvSymbol,
  width = 350,
  height = 220,
  locale = 'en',
  dateRange = '1D',
  colorTheme,
  isTransparent = true,
  containerClassName = '',
  chartOnly = false,
  noTimeScale = false,
}: TradingViewQuoteProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !tvSymbol || typeof window === 'undefined') return;

    const theme = resolveTheme(colorTheme);
    container.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-mini-symbol-overview.js';
    script.type = 'text/javascript';
    script.async = true;

    const config = {
      symbol: tvSymbol,
      width: normalizeSize(width, 350),
      height: normalizeSize(height, 220),
      locale,
      dateRange,
      colorTheme: theme,
      isTransparent,
      autosize: typeof width === 'string' || typeof height === 'string',
      chartOnly,
      noTimeScale,
      trendLineColor: theme === 'dark' ? 'rgba(56, 189, 248, 1)' : 'rgba(33, 150, 243, 1)',
      underLineColor: theme === 'dark' ? 'rgba(56, 189, 248, 0.15)' : 'rgba(33, 150, 243, 0.15)',
    };

    script.innerHTML = JSON.stringify(config);
    container.appendChild(script);

    return () => {
      container.innerHTML = '';
    };
  }, [tvSymbol, width, height, locale, dateRange, colorTheme, isTransparent, chartOnly, noTimeScale]);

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
