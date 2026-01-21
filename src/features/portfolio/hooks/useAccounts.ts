// En: src/features/portfolio/hooks/useAccounts.ts

import { useState, useEffect } from 'react';
import { type Account, fetchAccounts } from '@/features/portfolio/services/portfolio.api';

type UseAccountsState = {
  accounts: Account[];
  loading: boolean;
  error: string | null;
};

export function useAccounts() {
  const [state, setState] = useState<UseAccountsState>({
    accounts: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setState(prev => ({ ...prev, loading: true, error: null }));
      try {
        const data = await fetchAccounts();
        if (!cancelled) {
          setState({
            accounts: data,
            loading: false,
            error: null,
          });
        }
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : 'No se pudo cargar las cuentas';
          setState({
            accounts: [],
            loading: false,
            error: message,
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []); // El array vacío asegura que se ejecute solo una vez

  return state;
}