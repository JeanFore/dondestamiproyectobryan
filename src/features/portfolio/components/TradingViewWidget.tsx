import { memo, useEffect, useMemo, useRef, useState } from 'react';
import type { AssetClass } from '@/features/analytics/services/symbolSearch.service';
import { searchSymbols } from '@/features/analytics/services/symbolSearch.service';

type TradingViewWidgetProps = {
  symbol: string;
  assetType?: string;
  highlightValue?: number;
  highlightPosition?: number;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const buildSymbol = (exchange: string, ticker: string) => `${exchange}:${ticker}`;

const normalizeSymbol = (value: string) => value?.trim().toUpperCase() ?? '';

const isCryptoSymbol = (ticker: string, assetType?: string) => {
  if (!ticker) return false;
  if (ticker.includes('USDT')) return true;
  return assetType?.toUpperCase() === 'CRYPTO';
};

const getExchangeCandidates = (ticker: string, assetType?: string) => {
  if (!ticker || ticker.includes(':')) {
    return [];
  }

  if (isCryptoSymbol(ticker, assetType)) {
    return ['BINANCE'];
  }

  const upper = ticker.toUpperCase();
  if (upper.length <= 3) {
    return ['NYSE', 'NASDAQ', 'AMEX'];
  }

  return ['NASDAQ', 'NYSE', 'AMEX'];
};

type SymbolErrorListener = (fullSymbol: string) => void;

const symbolErrorListeners = new Set<SymbolErrorListener>();
let consolePatched = false;

const ensureConsolePatched = () => {
  if (consolePatched || typeof window === 'undefined') return;

  const originalError = console.error;
  const originalWarn = console.warn;

  const intercept = (method: typeof console.error) => {
    return (...args: unknown[]) => {
      method(...args);
      const symbolArg = args.find(
        arg => typeof arg === 'string' && arg.includes('symbol resolving error')
      );
      if (typeof symbolArg === 'string') {
        const match = symbolArg.match(/Chart\.MiniChart:([A-Z0-9:_\-.]+)/);
        const resolvedSymbol = match?.[1];
        if (resolvedSymbol) {
          symbolErrorListeners.forEach(listener => listener(resolvedSymbol));
        }
      }
    };
  };

  console.error = intercept(originalError);
  console.warn = intercept(originalWarn);
  consolePatched = true;
};

const subscribeToSymbolErrors = (listener: SymbolErrorListener) => {
  ensureConsolePatched();
  symbolErrorListeners.add(listener);
  return () => {
    symbolErrorListeners.delete(listener);
  };
};

function TradingViewWidget({
  symbol,
  assetType,
  highlightValue = 4.2,
  highlightPosition = 40,
}: TradingViewWidgetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const normalized = useMemo(() => normalizeSymbol(symbol), [symbol]);
  const prefixed = normalized.includes(':');
  const [resolvedSymbol, setResolvedSymbol] = useState<string | null>(null);
  const skipSearch = prefixed || isCryptoSymbol(normalized, assetType);
  const exchangeCandidates = useMemo(
    () => getExchangeCandidates(normalized, assetType),
    [normalized, assetType]
  );
  const safeHighlightPosition = clamp(highlightPosition, 5, 95);

  const [candidateIndex, setCandidateIndex] = useState(0);

  useEffect(() => {
    setCandidateIndex(0);
  }, [normalized, prefixed, assetType]);

  useEffect(() => {
    if (!normalized || skipSearch) {
      setResolvedSymbol(null);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();
    const searchAssetClass: AssetClass =
      assetType?.toUpperCase() === 'CRYPTO' ? 'Crypto' : 'Stocks';

    searchSymbols(normalized, searchAssetClass, { limit: 5, signal: controller.signal })
      .then(hits => {
        if (cancelled) return;
        if (!hits.length) {
          setResolvedSymbol(null);
          return;
        }

        const normalizedTicker = normalized.replace(/[^A-Z0-9]/g, '');
        const exact = hits.find(hit => hit.symbol.toUpperCase() === normalizedTicker);
        const best = exact ?? hits[0];
        if (best?.exchange) {
          setResolvedSymbol(`${best.exchange}:${best.symbol.toUpperCase()}`);
        } else {
          setResolvedSymbol(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResolvedSymbol(null);
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [assetType, normalized, skipSearch]);

  const activeSymbol = useMemo(() => {
    if (!normalized) return '';
    if (prefixed) return normalized;
    if (resolvedSymbol) return resolvedSymbol;
    const exchange = exchangeCandidates[candidateIndex];
    if (!exchange) return '';
    return buildSymbol(exchange, normalized);
  }, [candidateIndex, exchangeCandidates, normalized, prefixed, resolvedSymbol]);

  useEffect(() => {
    const element = containerRef.current;
    if (!element || !activeSymbol) {
      return;
    }

    element.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-symbol-overview.js';
    script.type = 'text/javascript';
    script.async = true;
    script.innerHTML = `
      {
        "lineWidth": 2,
        "lineType": 0,
        "chartType": "area",
        "fontColor": "rgb(106, 109, 120)",
        "gridLineColor": "rgba(242, 242, 242, 0.06)",
        "volumeUpColor": "rgba(34, 171, 148, 0.5)",
        "volumeDownColor": "rgba(247, 82, 95, 0.5)",
        "backgroundColor": "#0F0F0F",
        "widgetFontColor": "#DBDBDB",
        "upColor": "#22ab94",
        "downColor": "#f7525f",
        "borderUpColor": "#22ab94",
        "borderDownColor": "#f7525f",
        "wickUpColor": "#22ab94",
        "wickDownColor": "#f7525f",
        "colorTheme": "dark",
        "isTransparent": false,
        "locale": "en",
        "chartOnly": true,
        "scalePosition": "right",
        "scaleMode": "Normal",
        "fontFamily": "-apple-system, BlinkMacSystemFont, Trebuchet MS, Roboto, Ubuntu, sans-serif",
        "valuesTracking": "1",
        "changeMode": "price-and-percent",
        "symbols": [
          [
            "${normalized}",
            "${activeSymbol}|1D"
          ]
        ],
        "dateRanges": [
          "1d|1",
          "1m|30",
          "3m|60",
          "12m|1D",
          "60m|1W",
          "all|1M"
        ],
        "studies": [
          "STD;SMA"
        ],
        "fontSize": "10",
        "headerFontSize": "medium",
        "autosize": true,
        "width": "100%",
        "height": "100%",
        "noTimeScale": false,
        "hideDateRanges": false
      }`;

    element.appendChild(script);

    return () => {
      element.innerHTML = '';
    };
  }, [activeSymbol, normalized]);

  useEffect(() => {
    if (
      prefixed ||
      resolvedSymbol ||
      exchangeCandidates.length === 0 ||
      candidateIndex >= exchangeCandidates.length - 1
    ) {
      return;
    }

    let handled = false;
    const observer = new MutationObserver(() => {
      const text = containerRef.current?.textContent?.toLowerCase() ?? '';
      if (!handled && (text.includes('invalid symbol') || text.includes("doesn't exist"))) {
        handled = true;
        setCandidateIndex(prev => {
          if (prev >= exchangeCandidates.length - 1) {
            return prev;
          }
          return prev + 1;
        });
      }
    });

    if (containerRef.current) {
      observer.observe(containerRef.current, { childList: true, subtree: true });
    }

    return () => observer.disconnect();
  }, [candidateIndex, exchangeCandidates, prefixed, resolvedSymbol]);

  useEffect(() => {
    if (
      prefixed ||
      resolvedSymbol ||
      exchangeCandidates.length === 0 ||
      candidateIndex >= exchangeCandidates.length - 1 ||
      !activeSymbol
    ) {
      return;
    }

    const unsubscribe = subscribeToSymbolErrors(symbolWithExchange => {
      if (symbolWithExchange === activeSymbol) {
        setCandidateIndex(prev => {
          if (prev >= exchangeCandidates.length - 1) {
            return prev;
          }
          return prev + 1;
        });
      }
    });

    return unsubscribe;
  }, [activeSymbol, candidateIndex, exchangeCandidates, prefixed]);

  if (!normalized) {
    return null;
  }

  const linkTarget = activeSymbol ? activeSymbol.replace(':', '-') : normalized;

  return (
    <div className="tradingview-widget-container relative h-full w-full" ref={containerRef}>
      <div className="tradingview-widget-container__widget h-full w-full" />
      {highlightValue !== undefined && (
        <div
          className="pointer-events-none absolute left-3 right-3 flex items-center gap-2 text-[11px] text-emerald-100 drop-shadow-sm"
          style={{ top: `${safeHighlightPosition}%` }}
        >
          <div className="flex-1 border-t border-dashed border-emerald-400 opacity-70" />
          <span className="rounded-md bg-black/70 px-2 py-0.5 font-semibold tracking-tight">
            {highlightValue.toFixed(2)}
          </span>
        </div>
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden text-[10px] text-gray-500 md:block">
        <a
          className="text-sky-400"
          href={`https://www.tradingview.com/symbols/${linkTarget}/`}
          target="_blank"
          rel="noopener nofollow"
        >
          {normalized} price
        </a>
        <span className="text-gray-500">&nbsp;by TradingView</span>
      </div>
    </div>
  );
}

export default memo(TradingViewWidget);
