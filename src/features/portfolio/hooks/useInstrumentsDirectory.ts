// src/features/portfolio/hooks/useInstrumentsDirectory.ts

import { useCallback, useEffect, useState } from 'react';
import { fetchInstruments, type Instrument } from '../services/portfolio.api';

export function useInstrumentsDirectory() {
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Usamos useCallback para que la función sea estable
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchInstruments();
      setInstruments(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar instrumentos');
    } finally {
      setLoading(false);
    }
  }, []);

  // Cargar al montar
  useEffect(() => {
    load();
  }, [load]);

  return { 
    instruments, 
    loading, 
    error, 
    refresh: load // <--- ¡EXPORTA ESTA FUNCIÓN!
  };
}