import { apiClient } from '@/core/api/client';
import { endpoints } from '@/core/api/endpoints';

export type HistoricalBarDto = {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
  average?: number;
  barCount?: number;
};

export type HistoricalBarsParams = {
  symbol: string;
  profile?: string;
  duration?: string;
  barSize?: string;
  whatToShow?: string;
  useRth?: boolean;
  limit?: number;
};

type HistoricalBarsResponse =
  | HistoricalBarDto[]
  | {
      profile?: string;
      symbol?: string;
      duration?: string;
      bar_size?: string;
      bars?: HistoricalBarDto[];
    };

export type DailyCandleDto = {
  symbol: string;
  timeframe: string;
  data_scope: string;
  asset_class: string;
  ts: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  provider?: string;
  source_feed?: string;
};

export type DailyCandlesParams = {
  symbol: string;
  timeframe?: string;
  limit?: number;
};

type DailyCandlesResponse = {
  symbol?: string;
  timeframe?: string;
  data_scope?: string;
  asset_class?: string;
  count?: number;
  sources?: Record<string, number>;
  candles?: DailyCandleDto[];
};

const defaultParams: Required<Omit<HistoricalBarsParams, 'symbol'>> = {
  profile: 'paper',
  duration: '5 D',
  barSize: '1 hour',
  whatToShow: 'TRADES',
  useRth: false,
  limit: 200,
};

const unwrapBars = (payload: HistoricalBarsResponse | undefined | null): HistoricalBarDto[] => {
  if (!payload) return [];
  if (Array.isArray(payload)) {
    return payload;
  }
  if (Array.isArray(payload.bars)) {
    return payload.bars;
  }
  return [];
};

export async function fetchHistoricalBars({
  symbol,
  profile = defaultParams.profile,
  duration = defaultParams.duration,
  barSize = defaultParams.barSize,
  whatToShow = defaultParams.whatToShow,
  useRth = defaultParams.useRth,
  limit = defaultParams.limit,
}: HistoricalBarsParams): Promise<HistoricalBarDto[]> {
  if (!symbol) {
    return [];
  }

  const { data } = await apiClient.get<HistoricalBarsResponse>(
    endpoints.marketdata.historical(),
    {
      params: {
        symbol,
        profile,
        duration,
        bar_size: barSize,
        what_to_show: whatToShow,
        use_rth: useRth,
        limit,
      },
    }
  );

  return unwrapBars(data);
}

export async function fetchDailyCandles({
  symbol,
  timeframe = '1D',
  limit = 200,
}: DailyCandlesParams): Promise<DailyCandleDto[]> {
  if (!symbol) {
    return [];
  }

  const { data } = await apiClient.get<DailyCandlesResponse>(endpoints.marketdata.candles(), {
    params: {
      symbol,
      timeframe,
      limit,
    },
  });

  return Array.isArray(data?.candles) ? data.candles : [];
}
