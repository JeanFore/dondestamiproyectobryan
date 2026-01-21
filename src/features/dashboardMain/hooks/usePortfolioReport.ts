import { useEffect, useState } from 'react';
import type { PortfolioProfile } from '@/features/portfolio/services/portfolio.api';
import { fetchPortfolioReport, type PortfolioReport } from '@/features/portfolio/services/portfolio.api';

type UsePortfolioReportOptions = {
  profile?: PortfolioProfile;
  accountCode?: string;
  taxRate?: number;
};

type UsePortfolioReportState = {
  report: PortfolioReport | null;
  loading: boolean;
  error: string | null;
};

const DEFAULT_OPTIONS: Required<UsePortfolioReportOptions> = {
  profile: 'real',
  accountCode: 'all',
  taxRate: 0.1,
};

export function usePortfolioReport(options: UsePortfolioReportOptions = {}): UsePortfolioReportState {
  const { profile, accountCode, taxRate } = { ...DEFAULT_OPTIONS, ...options };
  const [state, setState] = useState<UsePortfolioReportState>({
    report: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    setState(prev => ({ ...prev, loading: true, error: null }));

    fetchPortfolioReport({
      profile,
      accountCode: accountCode !== 'all' ? accountCode : undefined,
      taxRate,
    })
      .then(report => {
        if (cancelled) return;
        setState({ report, loading: false, error: null });
      })
      .catch(error => {
        if (cancelled) return;
        const message = error instanceof Error ? error.message : 'No se pudo cargar el reporte.';
        setState({ report: null, loading: false, error: message });
      });

    return () => {
      cancelled = true;
    };
  }, [profile, accountCode, taxRate]);

  return state;
}
