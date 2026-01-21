import { useCallback, useEffect, useState } from 'react';
import type { PortfolioProfile } from '../services/portfolio.api';
import {
  fetchOptionContracts,
  type FetchOptionContractsParams,
  type OptionContract,
} from '../services/portfolio.api';

type UseOptionContractsParams = FetchOptionContractsParams & {
  profile?: PortfolioProfile;
};

export function useOptionContracts(params: UseOptionContractsParams = {}) {
  const [contracts, setContracts] = useState<OptionContract[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchOptionContracts({
        profile: params.profile,
        accountCode: params.accountCode,
        status: params.status,
        symbol: params.symbol,
      });
      setContracts(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudieron cargar los contratos de opciones';
      setError(message);
      setContracts([]);
    } finally {
      setLoading(false);
    }
  }, [params.accountCode, params.profile, params.status, params.symbol]);

  useEffect(() => {
    load();
  }, [load]);

  return { contracts, loading, error, refresh: load };
}
