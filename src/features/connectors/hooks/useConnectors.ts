import { useCallback, useEffect, useState } from 'react';

import { Connector } from '@/core/types/connectors';

import { fetchConnectors } from '../services/connectors.api';

interface UseConnectorsState {
  data: Connector[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

interface UseConnectorsOptions {
  refreshInterval?: number;
}

export function useConnectors(options: UseConnectorsOptions = {}): UseConnectorsState {
  const { refreshInterval } = options;
  const [data, setData] = useState<Connector[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const connectors = await fetchConnectors();
      setData(connectors);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'No se pudo cargar la lista de conectores';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!refreshInterval || refreshInterval <= 0) {
      return;
    }
    const handle = window.setInterval(() => {
      void load();
    }, refreshInterval);
    return () => window.clearInterval(handle);
  }, [load, refreshInterval]);

  return {
    data,
    loading,
    error,
    reload: load,
  };
}
