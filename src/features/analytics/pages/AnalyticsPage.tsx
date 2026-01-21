import { useEffect, useMemo, useState } from 'react';

import type { SymbolHit } from '@/features/analytics/services/symbolSearch.service';
import SymbolSearchTrigger from '../components/SymbolSearchTrigger';
import SymbolOverviewCard from '../components/SymbolOverviewCard';
import { TickerTape } from '@/features/dashboardMain/components/TickerTape';
import { fetchRelatedSymbols } from '@/features/analytics/services/relatedSymbols.service';
import { useLoader } from '@/context/LoaderContext';

const DEFAULT_TV_SYMBOL = 'NASDAQ:AAPL';

const EXCHANGE_MAP: Record<string, string> = {
  NASDAQ: 'NASDAQ',
  NYSE: 'NYSE',
  AMEX: 'AMEX',
  CBOE: 'CBOE',
  FX: 'FX',
  CRYPTO: 'BINANCE',
};

function toTradingViewSymbol(hit: SymbolHit): string {
  const symbol = hit.symbol?.trim() ?? '';
  if (!symbol) return DEFAULT_TV_SYMBOL;
  if (symbol.includes(':')) return symbol;

  const exchangeKey = hit.exchange?.toUpperCase?.() ?? '';
  const fallbackExchange = exchangeKey || 'NASDAQ';
  const exchange = EXCHANGE_MAP[exchangeKey] ?? fallbackExchange;

  return `${exchange}:${symbol.toUpperCase()}`;
}

export default function AnalyticsPage() {
  const { startLoading, stopLoading } = useLoader();
  const [selected, setSelected] = useState<SymbolHit | null>(null);
  const [relatedSymbols, setRelatedSymbols] = useState<string[]>([]);
  const [relatedLoading, setRelatedLoading] = useState(false);
  const [relatedMessage, setRelatedMessage] = useState<string | null>(null);

  const tvSymbol = useMemo(() => {
    if (!selected) return DEFAULT_TV_SYMBOL;
    return toTradingViewSymbol(selected);
  }, [selected]);

  useEffect(() => {
    let cancelled = false;

    if (!selected) {
      setRelatedSymbols([]);
      setRelatedMessage(null);
      setRelatedLoading(false);
      return;
    }

    setRelatedLoading(true);
    setRelatedMessage(null);

    fetchRelatedSymbols(selected.symbol, 6)
      .then(list => {
        if (cancelled) return;
        const filtered = list.filter(
          sym => sym.toUpperCase() !== selected.symbol.toUpperCase()
        );
        setRelatedSymbols(filtered);
        if (!filtered.length) {
          setRelatedMessage('Sin simbolos relacionados.');
        }
      })
      .catch(() => {
        if (cancelled) return;
        setRelatedSymbols([]);
        setRelatedMessage('No se pudo cargar simbolos relacionados.');
      })
      .finally(() => {
        if (!cancelled) {
          setRelatedLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selected]);

  const tapeSymbols = useMemo(() => {
    if (!selected || !relatedSymbols.length) return null;

    const exchangeKey = selected.exchange?.toUpperCase?.() ?? '';
    const fallbackExchange = exchangeKey || 'NASDAQ';
    const exchange = EXCHANGE_MAP[exchangeKey] ?? fallbackExchange;

    return relatedSymbols.map(symbol => ({
      proName: `${exchange}:${symbol}`,
      title: symbol,
    }));
  }, [relatedSymbols, selected]);

  const handleSymbolSelect = async (ticker: string) => {
    if (!ticker) return;

    // 1. Try to find the symbol using the search service
    try {
      const hits = await import('@/features/analytics/services/symbolSearch.service').then(m =>
        m.searchSymbols(ticker, 'All', { limit: 1 })
      );

      if (hits.length > 0) {
        setSelected(hits[0]);
        return;
      }
    } catch (error) {
      console.error('Error searching for symbol:', error);
    }

    // 2. Fallback: Create a synthetic SymbolHit if search fails
    // Try to guess exchange or default to NASDAQ
    let exchange = 'NASDAQ';
    let cleanTicker = ticker.toUpperCase();

    if (ticker.includes(':')) {
      const parts = ticker.split(':');
      exchange = parts[0].toUpperCase();
      cleanTicker = parts[1].toUpperCase();
    }

    const syntheticHit: SymbolHit = {
      symbol: cleanTicker,
      name: cleanTicker,
      exchange: exchange,
      assetClass: 'Stocks',
      currency: 'USD',
      last: null,
      change1hPct: null,
      change24hPct: null,
    };

    setSelected(syntheticHit);
  };

  return (
    <div className="p-3 md:p-4 space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        <SymbolSearchTrigger
          value={selected}
          onChange={setSelected}
          placeholder="Buscar simbolo"
        />

        {selected && !tapeSymbols && (
          <div className="text-xs text-muted-foreground">
            {relatedLoading ? 'Cargando simbolos relacionados...' : relatedMessage ?? 'Selecciona un simbolo para ver relacionados.'}
          </div>
        )}
        <button
          onClick={() => {
            startLoading('manual-test');
            setTimeout(() => stopLoading('manual-test'), 3000);
          }}
          className="px-3 py-2 text-sm font-medium text-white bg-emerald-600 rounded-md hover:bg-emerald-700 transition-colors"
          disabled={false}
        >
          Test Loader
        </button>
      </div>

      <SymbolOverviewCard tvSymbol={tvSymbol} onSymbolSelect={handleSymbolSelect} />
    </div>
  );
}
