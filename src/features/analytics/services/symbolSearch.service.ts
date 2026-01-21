import { apiClient } from '@/core/api/client';
import { endpoints } from '@/core/api/endpoints';

export type AssetClass =
  | 'All' | 'Stocks' | 'Funds' | 'Futures' | 'Forex'
  | 'Crypto' | 'Indices' | 'Bonds' | 'Economy' | 'Options';

export type SymbolHit = {
  symbol: string;
  name: string;
  exchange: string;
  assetClass: AssetClass;
  currency: string;
  last: number | null;
  change1hPct: number | null;   // -0.012 = -1.2%
  change24hPct: number | null;  //  0.045 = +4.5%
  country?: string;
  tags?: string[];
  logoUrl?: string;
};

type SymbolSearchProfile = 'real' | 'paper';

export type SearchSymbolsOptions = {
  limit?: number;
  profile?: SymbolSearchProfile;
  signal?: AbortSignal;
};

type SymbolSearchHitDto = {
  symbol?: string | null;
  proName?: string | null;
  name?: string | null;
  exchange?: string | null;
  asset_class?: string | null;
  currency?: string | null;
  last?: number | null;
  change_1h?: number | null;
  change_1h_pct?: number | null;
  change_24h?: number | null;
  change_24h_pct?: number | null;
  country?: string | null;
  tags?: (string | null)[] | null;
  logo_url?: string | null;
};

const DEFAULT_PROFILE: SymbolSearchProfile = 'real';
const DEFAULT_LIMIT = 20;

const ASSET_CLASS_LOOKUP: Record<string, AssetClass> = {
  all: 'All',
  stock: 'Stocks',
  stocks: 'Stocks',
  equity: 'Stocks',
  equities: 'Stocks',
  fund: 'Funds',
  funds: 'Funds',
  mutualfund: 'Funds',
  mutualfunds: 'Funds',
  future: 'Futures',
  futures: 'Futures',
  forex: 'Forex',
  fx: 'Forex',
  currency: 'Forex',
  crypto: 'Crypto',
  cryptocurrency: 'Crypto',
  index: 'Indices',
  indices: 'Indices',
  bond: 'Bonds',
  bonds: 'Bonds',
  economy: 'Economy',
  macro: 'Economy',
  option: 'Options',
  options: 'Options',
};

function toNullableNumber(value: unknown): number | null {
  if (typeof value !== 'number' || Number.isNaN(value) || !Number.isFinite(value)) {
    return null;
  }
  return value;
}

function pickPercentage(primary?: number | null, fallback?: number | null): number | null {
  const primaryValue = toNullableNumber(primary);
  if (primaryValue !== null) return primaryValue;
  return toNullableNumber(fallback);
}

function normalizeAssetClass(value?: string | null): AssetClass {
  if (!value) return 'Stocks';
  const normalized = value.trim();
  if (!normalized) return 'Stocks';
  const lookupKey = normalized.toLowerCase().replace(/[\s_-]/g, '');
  return ASSET_CLASS_LOOKUP[lookupKey] ?? 'Stocks';
}

function normalizeString(value?: string | null): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : undefined;
}

function normalizeTags(tags?: (string | null)[] | null): string[] | undefined {
  if (!tags?.length) return undefined;
  const normalized = tags
    .map(normalizeString)
    .filter((tag): tag is string => Boolean(tag));
  return normalized.length ? normalized : undefined;
}

function compareByChange24hDesc(a: SymbolHit, b: SymbolHit): number {
  const aValue = a.change24hPct ?? Number.NEGATIVE_INFINITY;
  const bValue = b.change24hPct ?? Number.NEGATIVE_INFINITY;
  if (aValue === bValue) return 0;
  return bValue - aValue;
}

function mapSymbolHit(dto: SymbolSearchHitDto): SymbolHit | null {
  const symbol = normalizeString(dto.symbol);
  if (!symbol) return null;

  const name = normalizeString(dto.name) ?? normalizeString(dto.proName) ?? symbol;
  const exchange = normalizeString(dto.exchange) ?? 'N/A';
  const currency = normalizeString(dto.currency) ?? 'USD';
  const country = normalizeString(dto.country);
  const logoUrl = normalizeString(dto.logo_url);

  return {
    symbol,
    name,
    exchange,
    assetClass: normalizeAssetClass(dto.asset_class),
    currency,
    last: toNullableNumber(dto.last),
    change1hPct: pickPercentage(dto.change_1h, dto.change_1h_pct),
    change24hPct: pickPercentage(dto.change_24h, dto.change_24h_pct),
    country,
    tags: normalizeTags(dto.tags),
    logoUrl,
  };
}

export async function searchSymbols(
  q: string,
  asset: AssetClass,
  options: SearchSymbolsOptions = {},
): Promise<SymbolHit[]> {
  const query = q?.trim() ?? '';
  if (!query) return [];

  const params: Record<string, string> = {
    limit: String(options.limit ?? DEFAULT_LIMIT),
    profile: options.profile ?? DEFAULT_PROFILE,
    q: query,
  };

  if (asset && asset !== 'All') {
    params.asset_class = asset.toLowerCase();
  }

  try {
    const response = await apiClient.get<SymbolSearchHitDto[]>(endpoints.symbols.search(), {
      params,
      signal: options.signal,
    });

    const hits = (response.data ?? [])
      .map(mapSymbolHit)
      .filter((hit): hit is SymbolHit => hit !== null);

    return hits.sort(compareByChange24hDesc);
  } catch (error) {
    console.error('[symbolSearch] fetch error', error);
    return [];
  }
}
