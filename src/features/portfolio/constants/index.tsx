import type { PortfolioProfile } from '@/features/portfolio/services/portfolio.api';
import type { AppliedFilters } from '@/features/portfolio/types';

export const DEFAULT_FILTERS: AppliedFilters = {
  profile: 'real',
  accountCode: 'all',
  taxRate: 0.1,
  source: 'all',
  assetType: 'all',
  search: '',
};

export const PROFILE_OPTIONS: { label: string; value: PortfolioProfile }[] = [
  { label: 'Real', value: 'real' },
  { label: 'Paper', value: 'paper' },
];

export const KNOWN_ACCOUNTS = ['50726265', 'U21241498', '355739179'];

export const SOURCE_OPTIONS = [
  { label: 'Todas las fuentes', value: 'all' as const },
  { label: 'Solo manuales', value: 'manual' as const },
  { label: 'Solo automaticas', value: 'system' as const },
];

export const ASSET_TYPE_OPTIONS = [
  { label: 'Todos los activos', value: 'all' as const },
  { label: 'Acciones', value: 'STK' as const },
  { label: 'Opciones', value: 'OPT' as const },
  { label: 'Cripto', value: 'CRYPTO' as const },
];