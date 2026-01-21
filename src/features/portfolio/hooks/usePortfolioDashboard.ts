import { useCallback, useEffect, useState } from 'react';
import {
  fetchPortfolioPositions,
  fetchPortfolioReport,
  fetchPortfolioValuation,
} from '@/features/portfolio/services/portfolio.api';
import type { DashboardState, UseDashboardArgs } from '@/features/portfolio/types';

export function usePortfolioDashboard({ filters }: UseDashboardArgs) {
  const [state, setState] = useState<DashboardState>({
    positions: [],
    valuation: [],
    report: null,
    loading: true,
    error: null,
  });

  // 1. Añadimos un estado "trigger" para forzar la recarga manual
  const [trigger, setTrigger] = useState(0);

  // 2. La función de 'refresh' ahora solo actualiza el trigger
  const refresh = useCallback(() => {
    setTrigger(t => t + 1); // Incrementar el trigger fuerza al useEffect a correr
  }, []);

  // 3. El useEffect es AHORA la ÚNICA fuente de verdad para cargar datos
  useEffect(() => {
    let cancelled = false;

    (async () => {
      setState(prev => ({ ...prev, loading: true, error: null }));
      try {
        const [positions, valuation, report] = await Promise.all([
          fetchPortfolioPositions({
            profile: filters.profile,
            accountCode: filters.accountCode !== 'all' ? filters.accountCode : undefined,
            source: filters.source !== 'all' ? filters.source : undefined,
          }),
          fetchPortfolioValuation({
            profile: filters.profile,
            accountCode: filters.accountCode !== 'all' ? filters.accountCode : undefined,
            taxRate: filters.taxRate,
          }),
          fetchPortfolioReport({
            profile: filters.profile,
            accountCode: filters.accountCode !== 'all' ? filters.accountCode : undefined,
            taxRate: filters.taxRate,
          }),
        ]);
        
        if (cancelled) return; // Previene "race conditions"

        setState({
          positions,
          valuation,
          report,
          loading: false,
          error: null,
        });
      } catch (error) {
        if (cancelled) return;
        const message =
          error instanceof Error
            ? error.message
            : 'No se pudo cargar el portafolio';
        setState(prev => ({
          ...prev,
          loading: false,
          error: message,
        }));
      }
    })();

    return () => {
      cancelled = true;
    };
    // 4. El hook se ejecuta si los filtros cambian (automático) O si el trigger cambia (manual)
  }, [filters.accountCode, filters.profile, filters.source, filters.taxRate, trigger]);

  return {
    ...state,
    refresh: refresh, // Devolvemos la nueva función de refresco
  };
}