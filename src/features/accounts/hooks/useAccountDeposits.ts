import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  fetchAccountDeposits,
  type AccountDeposit,
  type FetchAccountDepositsParams,
} from '@/features/accounts/services/accounts.api';

type State = {
  deposits: AccountDeposit[];
  loading: boolean;
  error: string | null;
};

export function useAccountDeposits(params?: FetchAccountDepositsParams) {
  const [state, setState] = useState<State>({ deposits: [], loading: true, error: null });
  const filtersKey = JSON.stringify(params ?? {});
  const resolvedParams = useMemo<FetchAccountDepositsParams | undefined>(() => {
    const parsed = JSON.parse(filtersKey) as FetchAccountDepositsParams;
    return Object.keys(parsed).length ? parsed : undefined;
  }, [filtersKey]);

  const load = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const data = await fetchAccountDeposits(resolvedParams);
      setState({ deposits: data, loading: false, error: null });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No se pudieron cargar los depositos';
      setState({ deposits: [], loading: false, error: message });
    }
  }, [resolvedParams]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, refresh: load };
}
