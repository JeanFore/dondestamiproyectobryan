import { useEffect, useState, useCallback } from 'react';
import { fetchAccounts, type Account } from '@/features/accounts/services/accounts.api';

type State = {
  accounts: Account[];
  loading: boolean;
  error: string | null;
};

export function useAccountDirectory() {
  const [state, setState] = useState<State>({ accounts: [], loading: true, error: null });

  const load = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const data = await fetchAccounts();
      setState({ accounts: data, loading: false, error: null });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No se pudieron cargar las cuentas';
      setState({ accounts: [], loading: false, error: message });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, refresh: load };
}
