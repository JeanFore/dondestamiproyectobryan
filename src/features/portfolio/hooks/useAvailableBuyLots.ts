import { useCallback, useEffect, useState } from 'react';
import type { PortfolioProfile } from '../services/portfolio.api';
import {
  fetchAvailableEquityBuys,
  type EquityAvailableLot,
  type FetchAvailableEquityBuysParams,
} from '../services/portfolio.api';

type UseAvailableLotsParams = Omit<FetchAvailableEquityBuysParams, 'profile'> & {
  profile?: PortfolioProfile;
};

export function useAvailableBuyLots(params: UseAvailableLotsParams) {
  const [data, setData] = useState<EquityAvailableLot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canFetch = Boolean(params.profile && params.accountCode && (params.instrumentId || params.symbol));

  const load = useCallback(async () => {
    if (!canFetch || !params.profile) {
      setData([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await fetchAvailableEquityBuys({
        profile: params.profile,
        accountCode: params.accountCode,
        instrumentId: params.instrumentId,
        symbol: params.symbol,
        withPrices: params.withPrices ?? true,
        taxRate: params.taxRate,
      });
      setData(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudieron obtener los lotes disponibles';
      setError(message);
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [canFetch, params.accountCode, params.instrumentId, params.profile, params.symbol, params.taxRate, params.withPrices]);

  useEffect(() => {
    load();
  }, [load]);

  return {
    lots: data,
    loading,
    error,
    refresh: load,
  };
}
