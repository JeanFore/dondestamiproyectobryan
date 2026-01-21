import { useEffect, useMemo, useRef } from 'react';

type TradingViewFinancialsProps = {
  tvSymbol: string;
  width?: number | string;
  height?: number | string;
  displayMode?: 'compact' | 'regular' | 'adaptive';
  locale?: 'en' | 'es' | 'pt' | 'fr' | 'de';
  colorTheme?: 'light' | 'dark';
  isTransparent?: boolean;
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

export default function TradingViewFinancials({
  tvSymbol,
  width = '100%',
  height = 420,
  displayMode = 'adaptive',
  locale = 'en',
  colorTheme,
  isTransparent = false,
  containerClassName = '',
}: TradingViewFinancialsProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const theme = useMemo(() => resolveTheme(colorTheme), [colorTheme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !tvSymbol || typeof window === 'undefined') return;

    container.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-financials.js';
    script.type = 'text/javascript';
    script.async = true;

    const config: Record<string, string | boolean> = {
      symbol: tvSymbol,
      colorTheme: theme,
      displayMode,
      isTransparent,
      locale,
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
  }, [tvSymbol, width, height, displayMode, locale, theme, isTransparent]);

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
