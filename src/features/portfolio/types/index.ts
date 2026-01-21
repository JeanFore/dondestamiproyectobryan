import type {
  PortfolioPosition,
  PortfolioProfile,
  PortfolioReport,
  PortfolioValuation,
} from '@/features/portfolio/services/portfolio.api';

export type AppliedFilters = {
  profile: PortfolioProfile;
  accountCode: string;
  taxRate: number;
  source: 'all' | 'manual' | 'system';
  assetType: 'all' | 'STK' | 'OPT' | 'CRYPTO';
  search: string;
};

export type DashboardState = {
  positions: PortfolioPosition[];
  valuation: PortfolioValuation[];
  report: PortfolioReport | null;
  loading: boolean;
  error: string | null;
};

export type UseDashboardArgs = {
  filters: AppliedFilters;
};

export type ModalState = 'idle' | 'loading' | 'success' | 'error';

export type FormState = {
  profile: PortfolioProfile;
  accountCode: string;
  instrumentId: string;
  symbol: string;
  name: string;
  assetType: string;
  currency: string;
  tradeDate: string;
  purchaseValue: string;
  quantity: string;
  manual: boolean;
  source: string;
  notes: string;
  premiumReceived: string;
  premiumDate: string;
  opKind: string;
  entryStrike: string;
  optionRight: string;
  optionExpiry: string;
  contracts: string;
  optionMultiplier: string;
  commission: string;
  fees: string;
};