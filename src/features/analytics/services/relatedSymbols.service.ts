import { endpoints } from '@/core/api/endpoints';

const fallbackBase =
  typeof window !== 'undefined' && window.location ? window.location.origin : 'http://localhost:8000';

function buildUrl(symbol: string, limit: number) {
  const base = endpoints.symbols.related();
  const url = /^https?:\/\//i.test(base) ? new URL(base) : new URL(base, fallbackBase);
  url.searchParams.set('symbol', symbol);
  url.searchParams.set('limit', String(limit));
  return url.toString();
}

export async function fetchRelatedSymbols(symbol: string, limit = 6): Promise<string[]> {
  if (!symbol) return [];

  try {
    const response = await fetch(buildUrl(symbol, limit));
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) return [];

    return data
      .filter((item): item is string => typeof item === 'string' && !!item.trim())
      .map(item => item.trim().toUpperCase());
  } catch (error) {
    console.error('[relatedSymbols] fetch error', error);
    return [];
  }
}
