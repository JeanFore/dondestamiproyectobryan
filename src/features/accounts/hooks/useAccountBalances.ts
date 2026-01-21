import { useCallback, useEffect, useState } from 'react';
import {
  fetchAccountBalances,
  type AccountBalance,
  type FetchAccountBalancesParams,
} from '@/features/accounts/services/accounts.api';

type State = {
  balances: AccountBalance[];
  loading: boolean;
  error: string | null;
};

type Options = FetchAccountBalancesParams & {
  autoRefreshMs?: number;
};

export function useAccountBalances(options?: Options) {
  const { ibAccount, autoRefreshMs } = options ?? {};
  const [state, setState] = useState<State>({ balances: [], loading: true, error: null });

  const load = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const data = await fetchAccountBalances({ ibAccount });
      setState({ balances: data, loading: false, error: null });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No se pudieron cargar los balances';
      setState({ balances: [], loading: false, error: message });
    }
  }, [ibAccount]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!autoRefreshMs) return undefined;
    const id = window.setInterval(load, autoRefreshMs);
    return () => window.clearInterval(id);
  }, [autoRefreshMs, load]);

  return { ...state, refresh: load };
}
