import { apiClient } from '@/core/api/client';
import { endpoints } from '@/core/api/endpoints';
import type { PortfolioProfile } from '@/features/portfolio/services/portfolio.api';

type NullableNumber = number | null;

function normalizeString(value?: string | null, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : fallback;
}

function normalizeOptionalString(value?: string | null): string | undefined {
  const normalized = normalizeString(value);
  return normalized ? normalized : undefined;
}

function normalizeNumber(
  primary?: number | null,
  fallback?: number | null,
): NullableNumber {
  const value =
    typeof primary === 'number' && Number.isFinite(primary)
      ? primary
      : typeof fallback === 'number' && Number.isFinite(fallback)
        ? fallback
        : null;
  return value;
}

export type AvailableEquityDto = {
  id?: number;
  symbol?: string | null;
  name?: string | null;
  exchange?: string | null;
  currency?: string | null;
  last_price?: number | null;
  lastPrice?: number | null;
  available_shares?: number | null;
  availableShares?: number | null;
  score?: number | null;
  source?: string | null;
  sector?: string | null;
};

export type AvailableEquity = {
  id?: number;
  symbol: string;
  name: string;
  exchange: string;
  currency: string;
  lastPrice: NullableNumber;
  availableShares: NullableNumber;
  score: NullableNumber;
  source?: string;
  sector?: string;
};

function mapAvailableEquity(dto: AvailableEquityDto): AvailableEquity | null {
  const symbol = normalizeString(dto.symbol);
  if (!symbol) return null;

  return {
    id: dto.id,
    symbol,
    name: normalizeString(dto.name, symbol),
    exchange: normalizeString(dto.exchange, 'NYSE'),
    currency: normalizeString(dto.currency, 'USD'),
    lastPrice: normalizeNumber(dto.last_price, dto.lastPrice),
    availableShares: normalizeNumber(dto.available_shares, dto.availableShares),
    score: normalizeNumber(dto.score),
    source: normalizeOptionalString(dto.source),
    sector: normalizeOptionalString(dto.sector),
  };
}

export type OptionContractDto = {
  id?: number;
  symbol?: string | null;
  option_symbol?: string | null;
  description?: string | null;
  exchange?: string | null;
  status?: string | null;
  contracts?: number | null;
  contracts_open?: number | null;
  entry_strike?: number | null;
  strike?: number | null;
  option_right?: string | null;
  right?: string | null;
  option_expiry?: string | null;
  expiry?: string | null;
  premium?: number | null;
  premium_total?: number | null;
  account_code?: string | null;
  accountCode?: string | null;
  source?: string | null;
};

export type OptionContract = {
  id?: number;
  symbol: string;
  description: string;
  exchange: string;
  status: string;
  contracts: NullableNumber;
  strike: NullableNumber;
  right?: string;
  expiry?: string;
  premium: NullableNumber;
  accountCode?: string;
  source?: string;
};

function mapOptionContract(dto: OptionContractDto): OptionContract | null {
  const symbol =
    normalizeString(dto.symbol) || normalizeString(dto.option_symbol);
  if (!symbol) return null;

  return {
    id: dto.id,
    symbol,
    description: normalizeString(dto.description, symbol),
    exchange: normalizeString(dto.exchange, 'CBOE'),
    status: normalizeString(dto.status, 'unknown'),
    contracts: normalizeNumber(dto.contracts, dto.contracts_open),
    strike: normalizeNumber(dto.entry_strike, dto.strike),
    right: normalizeOptionalString(dto.option_right ?? dto.right),
    expiry: normalizeOptionalString(dto.option_expiry ?? dto.expiry),
    premium: normalizeNumber(dto.premium, dto.premium_total),
    accountCode:
      normalizeOptionalString(dto.account_code) ??
      normalizeOptionalString(dto.accountCode),
    source: normalizeOptionalString(dto.source),
  };
}

export type FetchEquitiesParams = {
  profile: PortfolioProfile;
  accountCode?: string;
};

export async function fetchAvailableEquities(
  params: FetchEquitiesParams,
): Promise<AvailableEquity[]> {
  const { data } = await apiClient.get<AvailableEquityDto[]>(
    endpoints.portfolio.equitiesAvailable(),
    {
      params: {
        profile: params.profile,
        account_code: params.accountCode === 'all' ? undefined : params.accountCode,
      },
    },
  );

  return (data ?? [])
    .map(mapAvailableEquity)
    .filter((item): item is AvailableEquity => item !== null);
}

export type FetchContractsParams = {
  profile: PortfolioProfile;
  status?: string;
  accountCode?: string;
  source?: string;
};

export async function fetchOptionContracts(
  params: FetchContractsParams,
): Promise<OptionContract[]> {
  const { data } = await apiClient.get<OptionContractDto[]>(
    endpoints.portfolio.optionContracts(),
    {
      params: {
        profile: params.profile,
        status:
          params.status && params.status !== 'all' ? params.status : undefined,
        account_code: params.accountCode === 'all' ? undefined : params.accountCode,
        source: params.source === 'all' ? undefined : params.source,
      },
    },
  );

  return (data ?? [])
    .map(mapOptionContract)
    .filter((item): item is OptionContract => item !== null);
}
