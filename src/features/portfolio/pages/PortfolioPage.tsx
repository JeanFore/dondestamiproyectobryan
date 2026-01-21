// En: src/features/portfolio/PortfolioPage.tsx

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  FileSpreadsheet,
  Landmark,
  Layers,
  LineChart,
  ListFilter,
  Plus,
  RefreshCcw,
  Search,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';

import type { AppliedFilters } from '@/features/portfolio/types';
import type {
  PortfolioPosition,
  PortfolioValuation,
} from '@/features/portfolio/services/portfolio.api';

import {
  ASSET_TYPE_OPTIONS,
  DEFAULT_FILTERS,
  PROFILE_OPTIONS,
  SOURCE_OPTIONS,
} from '../constants';
import { usePortfolioDashboard } from '../hooks/usePortfolioDashboard';
import { useInstrumentsDirectory } from '../hooks/useInstrumentsDirectory';
import SidebarCard from '../components/SidebarCard';
import MetricCard from '../components/MetricCard';
import ChoiceModal, { type ChoiceOption } from '../components/ChoiceModal';
import MetricDetailPanel from '../components/MetricDetailPanel';
import { formatCurrency } from '../utils/formatting';
import Skeleton from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import PositionGroupCard from '../components/PositionGroupCard';
import CreatePositionModal from '../components/CreatePositionModal';
import { useAccounts } from '../hooks/useAccounts';
import ViewToggle from '../components/ViewToggle';
import PositionsTable from '../components/PositionsTable';
import Pagination from '../components/ui/Pagination';
import { useWatchlists } from '@/features/dashboardMain/hooks/useWatchlists';
import { WatchlistDraftInstrument } from '@/features/dashboardMain/services/watchlists.service';
import {
  fetchAvailableEquities,
  fetchOptionContracts,
  type AvailableEquity,
  type OptionContract,
} from '@/features/analytics/services/tradingAvailability.service';
import IconButton from '../components/ui/IconButton';
import { buildDashboardMetricCards } from '../utils/dashboardMetrics';
import { useLoader } from '@/context/LoaderContext';

const MAX_ROWS = 5;
const SIDEBAR_PAGE_SIZE = 6;
const CONTRACT_STATUS_FALLBACKS = ['rolled', 'open', 'pending', 'expired'] as const;

type SidebarModal = 'account' | 'source' | 'asset' | null;

type AsyncState = {
  loading: boolean;
  error: string | null;
};

function matchesSourceFilter(filter: AppliedFilters['source'], candidate?: string): boolean {
  if (filter === 'all') return true;
  const normalized = (candidate ?? 'system').toLowerCase();
  return normalized === filter;
}

function matchesSearch(query: string, values: (string | undefined)[]): boolean {
  if (!query) return true;
  const normalized = query.toLowerCase();
  return values.some(value => value?.toLowerCase().includes(normalized));
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return 'No se pudo cargar la informacion.';
}

// --- FUNCION AUXILIAR PARA EL EXCHANGE ---
function guessExchange(symbol: string, assetType: string): string {
  if (assetType === 'CRYPTO') {
    return 'BINANCE';
  }
  if (symbol.length <= 3) {
    return 'NYSE';
  }
  return 'NASDAQ';
}

export default function PortfolioPage() {
  const { startLoading, stopLoading } = useLoader();
  const [filters, setFilters] = useState<AppliedFilters>(DEFAULT_FILTERS);
  const [activeModal, setActiveModal] = useState<SidebarModal>(null);
  const [contractStatus, setContractStatus] = useState<string>('rolled');

  const [modalOpen, setModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isWatchlistCreating, setIsWatchlistCreating] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sidebarPage, setSidebarPage] = useState(1);
  const [activeMetric, setActiveMetric] = useState<string | null>(null);
  const [sidebarTab, setSidebarTab] = useState<'resumen' | 'reportes'>('resumen');

  const [equities, setEquities] = useState<AvailableEquity[]>([]);
  const [equitiesState, setEquitiesState] = useState<AsyncState>({ loading: false, error: null });
  const equitiesRequestId = useRef(0);

  const [contracts, setContracts] = useState<OptionContract[]>([]);
  const [contractsState, setContractsState] = useState<AsyncState>({ loading: false, error: null });
  const contractsRequestId = useRef(0);

  const dashboard = usePortfolioDashboard({ filters });
  const instrumentsDirectory = useInstrumentsDirectory();
  const { accounts: fetchedAccounts, loading: accountsLoading } = useAccounts();

  // Effect to manage global loading state based on local loading states
  useEffect(() => {
    const isLoading =
      dashboard.loading ||
      accountsLoading;

    console.log('[PortfolioPage] Effect. isLoading:', isLoading);

    if (isLoading) {
      startLoading('portfolio-content');
    } else {
      stopLoading('portfolio-content');
    }

    return () => {
      stopLoading('portfolio-content');
    };
  }, [dashboard.loading, accountsLoading, startLoading, stopLoading]);

  const { createList, updateList, lists } = useWatchlists();

  const handleFilterChange = useCallback(
    <K extends keyof AppliedFilters>(field: K, value: AppliedFilters[K]) => {
      setFilters(prev => ({
        ...prev,
        [field]: value,
      }));
    },
    [],
  );
  const globalStartingBalance = useMemo(() => {
    return fetchedAccounts.reduce((sum, acc) => sum + acc.startingBalance, 0);
  }, [fetchedAccounts]);

  const filteredStartingBalance = useMemo(() => {
    if (filters.accountCode === 'all') {
      return globalStartingBalance;
    }
    const found = fetchedAccounts.find(acc => acc.ibAccount === filters.accountCode);
    return found?.startingBalance ?? 0;
  }, [fetchedAccounts, filters.accountCode, globalStartingBalance]);

  const filteredPositions = useMemo(() => {
    return dashboard.positions
      .filter(position => {
        if (filters.assetType !== 'all' && position.assetType !== filters.assetType) return false;
        if (
          filters.source !== 'all' &&
          (filters.source === 'manual' ? !position.manual : position.manual)
        )
          return false;
        if (filters.search) {
          const searchLower = filters.search.toLowerCase();
          return (
            position.symbol.toLowerCase().includes(searchLower) ||
            position.name.toLowerCase().includes(searchLower)
          );
        }
        return true;
      })
      .sort((a, b) => new Date(b.tradeDate).getTime() - new Date(a.tradeDate).getTime());
  }, [dashboard.positions, filters]);

  const positionsByInstrument = useMemo(() => {
    const grouped = new Map<
      number,
      { valuation: PortfolioValuation | undefined; positions: PortfolioPosition[] }
    >();

    dashboard.valuation.forEach(val => {
      grouped.set(val.instrumentId, {
        valuation: val,
        positions: [],
      });
    });

    filteredPositions.forEach(position => {
      const existing = grouped.get(position.instrumentId);
      if (existing) {
        existing.positions.push(position);
      } else {
        grouped.set(position.instrumentId, {
          valuation: undefined,
          positions: [position],
        });
      }
    });

    return Array.from(grouped.entries())
      .map(([instrumentId, info]) => ({
        instrumentId,
        valuation: info.valuation,
        positions: info.positions.sort(
          (a, b) => new Date(b.tradeDate).getTime() - new Date(a.tradeDate).getTime(),
        ),
      }))
      .sort((a, b) => (b.valuation?.marketValue ?? 0) - (a.valuation?.marketValue ?? 0));
  }, [filteredPositions, dashboard.valuation]);

  const summaryTotals = dashboard.report?.totals;
  const insights = dashboard.report?.insights;
  const freeForOptions = dashboard.report?.freeForOptions ?? 0;
  const expiringSoonCount = dashboard.report?.expiringThisWeek.length ?? 0;

  const metricCards = useMemo(
    () =>
      buildDashboardMetricCards({
        totals: summaryTotals,
        insights,
        freeForOptions,
        expiringSoonCount,
      }),
    [summaryTotals, insights, freeForOptions, expiringSoonCount],
  );

  useEffect(() => {
    if (metricCards.length === 0) {
      if (activeMetric !== null) {
        setActiveMetric(null);
      }
      return;
    }
    if (!activeMetric || !metricCards.some(card => card.key === activeMetric)) {
      setActiveMetric(metricCards[0].key);
    }
  }, [metricCards, activeMetric]);

  const openModal = () => setModalOpen(true);
  const closeModal = () => setModalOpen(false);

  const handleRefreshAfterCreate = async () => {
    await dashboard.refresh();
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  const CARDS_PER_PAGE = 4;
  const totalPages = Math.ceil(positionsByInstrument.length / CARDS_PER_PAGE);
  const paginatedPositions = useMemo(() => {
    const start = (currentPage - 1) * CARDS_PER_PAGE;
    return positionsByInstrument.slice(start, start + CARDS_PER_PAGE);
  }, [positionsByInstrument, currentPage]);

  const portfolioWatchlist = useMemo(() => {
    return lists.find(list => list.name === 'Mi Portafolio');
  }, [lists]);

  const handleSyncWatchlist = async () => {
    if (positionsByInstrument.length === 0) {
      alert('No hay activos en la vista actual para crear una watchlist.');
      return;
    }
    setIsWatchlistCreating(true);
    try {
      const watchlistItems: WatchlistDraftInstrument[] = positionsByInstrument
        .map(group => {
          const valuation = group.valuation;
          const position = group.positions[0];
          const rawSymbol = valuation?.symbol ?? position?.symbol;
          if (!rawSymbol) {
            return null;
          }

          const name = valuation?.name ?? position?.name ?? rawSymbol;
          const assetType = position?.assetType ?? 'STOCK';
          const exchange = guessExchange(rawSymbol, assetType);
          const tvSymbol = `${exchange}:${rawSymbol}`;

          return {
            symbol: tvSymbol,
            name,
          };
        })
        .filter((item): item is WatchlistDraftInstrument => Boolean(item));

      if (portfolioWatchlist) {
        await updateList(portfolioWatchlist.id, {
          name: 'Mi Portafolio',
          items: watchlistItems,
          description: 'Watchlist generada automáticamente desde el portafolio.',
        });
      } else {
        await createList(
          'Mi Portafolio',
          'stocks',
          watchlistItems,
          'Watchlist generada automáticamente desde el portafolio.',
        );
      }
    } catch (error) {
      console.error('Error sync watchlist:', error);
    } finally {
      setIsWatchlistCreating(false);
    }
  };

  const equitiesRefresh = useCallback(async () => {
    equitiesRequestId.current += 1;
    const requestId = equitiesRequestId.current;
    setEquitiesState({ loading: true, error: null });
    try {
      const data = await fetchAvailableEquities({
        profile: filters.profile,
        accountCode: filters.accountCode,
      });
      if (requestId !== equitiesRequestId.current) return;
      setEquities(data);
      setEquitiesState({ loading: false, error: null });
    } catch (error) {
      if (requestId !== equitiesRequestId.current) return;
      setEquities([]);
      setEquitiesState({ loading: false, error: getErrorMessage(error) });
    }
  }, [filters.accountCode, filters.profile]);

  const contractsRefresh = useCallback(async () => {
    contractsRequestId.current += 1;
    const requestId = contractsRequestId.current;
    setContractsState({ loading: true, error: null });
    try {
      const data = await fetchOptionContracts({
        profile: filters.profile,
        status: contractStatus,
        accountCode: filters.accountCode,
        source: filters.source,
      });
      if (requestId !== contractsRequestId.current) return;
      setContracts(data);
      setContractsState({ loading: false, error: null });
    } catch (error) {
      if (requestId !== contractsRequestId.current) return;
      setContracts([]);
      setContractsState({ loading: false, error: getErrorMessage(error) });
    }
  }, [contractStatus, filters.accountCode, filters.profile, filters.source]);

  useEffect(() => {
    void equitiesRefresh();
  }, [equitiesRefresh]);

  useEffect(() => {
    void contractsRefresh();
  }, [contractsRefresh]);

  const normalizedSearch = filters.search.trim().toLowerCase();

  const filteredEquities = useMemo(() => {
    return equities.filter(item => {
      if (filters.assetType !== 'all' && filters.assetType !== 'STK') return false;
      if (!matchesSourceFilter(filters.source, item.source)) return false;
      if (
        normalizedSearch &&
        !matchesSearch(normalizedSearch, [item.symbol, item.name, item.sector, item.exchange])
      ) {
        return false;
      }
      return true;
    });
  }, [equities, filters.assetType, filters.source, normalizedSearch]);

  const filteredContracts = useMemo(() => {
    return contracts.filter(item => {
      if (filters.assetType !== 'all' && filters.assetType !== 'OPT') return false;
      if (!matchesSourceFilter(filters.source, item.source)) return false;
      if (
        filters.accountCode !== 'all' &&
        item.accountCode &&
        item.accountCode !== filters.accountCode
      ) {
        return false;
      }
      if (
        normalizedSearch &&
        !matchesSearch(normalizedSearch, [item.symbol, item.description, item.status])
      ) {
        return false;
      }
      return true;
    });
  }, [contracts, filters.accountCode, filters.assetType, filters.source, normalizedSearch]);

  const visibleEquities = filteredEquities.slice(0, MAX_ROWS);
  const visibleContracts = filteredContracts.slice(0, MAX_ROWS);

  const accountLabel = useMemo(() => {
    if (filters.accountCode === 'all') return 'Todas las cuentas';
    const found = fetchedAccounts.find(acc => acc.ibAccount === filters.accountCode);
    if (!found) return filters.accountCode;
    return `${found.alias || 'Cuenta'} (${found.ibAccount})`;
  }, [fetchedAccounts, filters.accountCode]);

  const accountOptions = useMemo<ChoiceOption<string>[]>(() => {
    const base: ChoiceOption<string>[] = [
      {
        value: 'all',
        label: 'Todas las cuentas',
        description: 'Incluye todo tu capital',
      },
    ];
    return [
      ...base,
      ...fetchedAccounts.map(acc => ({
        value: acc.ibAccount,
        label: acc.alias || acc.ibAccount,
        description: `Saldo actual ${formatCurrency(
          acc.currentBalance,
          acc.baseCurrency || 'USD',
        )}`,
        hint: acc.baseCurrency,
      })),
    ];
  }, [fetchedAccounts]);

  const sourceOptions: ChoiceOption<AppliedFilters['source']>[] = useMemo(
    () =>
      SOURCE_OPTIONS.map(option => ({
        value: option.value,
        label: option.label,
        description:
          option.value === 'manual'
            ? 'Solo operaciones cargadas manualmente'
            : option.value === 'system'
              ? 'Solo operaciones sincronizadas'
              : 'Todas las fuentes',
      })),
    [],
  );

  const assetOptions: ChoiceOption<AppliedFilters['assetType']>[] = useMemo(
    () =>
      ASSET_TYPE_OPTIONS.map(option => ({
        value: option.value,
        label: option.label,
        description:
          option.value === 'all'
            ? 'Acciones, opciones y cripto'
            : option.label,
      })),
    [],
  );

  const sourceLabel =
    SOURCE_OPTIONS.find(option => option.value === filters.source)?.label ?? 'Todas las fuentes';
  const assetLabel =
    ASSET_TYPE_OPTIONS.find(option => option.value === filters.assetType)?.label ??
    'Todos los activos';

  const contractStatusOptions = useMemo(() => {
    const set = new Set<string>(['all', ...CONTRACT_STATUS_FALLBACKS]);
    contracts.forEach(contract => {
      if (contract.status) {
        set.add(contract.status);
      }
    });
    return Array.from(set);
  }, [contracts]);

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setContractStatus('rolled');
  };

  const sidebarCards = [
    {
      key: 'profile',
      node: (
        <SidebarCard
          title="Perfil"
          subtitle="Entorno de trading"
          icon={<LineChart className="h-4 w-4" />}
        >
          <div className="flex flex-wrap gap-2">
            {PROFILE_OPTIONS.map(option => {
              const isActive = option.value === filters.profile;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleFilterChange('profile', option.value)}
                  className={`rounded-2xl px-3 py-1 text-xs font-semibold transition-colors ${isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted/60 text-muted-foreground hover:bg-muted'
                    }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </SidebarCard>
      ),
    },
    {
      key: 'account',
      node: (
        <SidebarCard
          title="Cuenta"
          subtitle={accountLabel}
          description={
            accountsLoading ? 'Cargando cuentas...' : 'Pulsa para cambiar la cuenta activa'
          }
          icon={<Wallet className="h-4 w-4" />}
          onClick={
            accountsLoading || !accountOptions.length ? undefined : () => setActiveModal('account')
          }
          disabled={accountsLoading || !accountOptions.length}
        />
      ),
    },
    {
      key: 'source',
      node: (
        <SidebarCard
          title="Fuente"
          subtitle={sourceLabel}
          description="Determina de donde vienen tus operaciones"
          icon={<ListFilter className="h-4 w-4" />}
          onClick={() => setActiveModal('source')}
        />
      ),
    },
    {
      key: 'asset',
      node: (
        <SidebarCard
          title="Tipo de activo"
          subtitle={assetLabel}
          description="Enfocate en el universo correcto"
          icon={<Layers className="h-4 w-4" />}
          onClick={() => setActiveModal('asset')}
        />
      ),
    },
    {
      key: 'tax',
      node: (
        <SidebarCard
          title="Tax rate"
          subtitle={`${(filters.taxRate * 100).toFixed(1)}%`}
          description="Ajusta la tasa para los reportes"
          icon={<Landmark className="h-4 w-4" />}
        >
          <input
            type="number"
            step="0.01"
            min="0"
            max="1"
            value={filters.taxRate}
            onChange={event =>
              handleFilterChange('taxRate', Number(event.target.value) || DEFAULT_FILTERS.taxRate)
            }
            className="w-full rounded-2xl border border-border/40 bg-background px-3 py-2 text-sm outline-none focus:border-primary/60"
          />
        </SidebarCard>
      ),
    },
    {
      key: 'search',
      node: (
        <SidebarCard
          title="Busqueda rapida"
          subtitle={
            filters.search ? `Filtrando por "${filters.search}"` : 'Busqueda por simbolo o nombre'
          }
          icon={<Search className="h-4 w-4" />}
        >
          <div className="flex items-center gap-2 rounded-2xl bg-muted/70 px-3 py-2 text-sm">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              type="search"
              placeholder="Buscar simbolo, nombre, notas..."
              value={filters.search}
              onChange={event => handleFilterChange('search', event.target.value)}
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => handleFilterChange('search', '')}
                className="rounded-full p-1 text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </SidebarCard>
      ),
    },
    {
      key: 'stocks',
      node: (
        <SidebarCard
          title="Stocks disponibles"
          subtitle={`Perfil ${filters.profile === 'real' ? 'Real' : 'Paper'}`}
          description="Acciones listas para operar segun tus filtros"
          icon={<TrendingUp className="h-4 w-4" />}
          action={
            <IconButton
              label="Actualizar stocks"
              loading={equitiesState.loading}
              onClick={event => {
                event.stopPropagation();
                void equitiesRefresh();
              }}
            >
              <RefreshCcw className="h-4 w-4" />
            </IconButton>
          }
        >
          <p className="text-xs text-muted-foreground">
            Ajusta los filtros de perfil, cuenta o fuente; al refrescar, las posiciones reflejarán
            la disponibilidad actual.
          </p>
        </SidebarCard>
      ),
    },
    {
      key: 'contracts',
      node: (
        <SidebarCard
          title="Contratos activos"
          subtitle="Controla tus operaciones con opciones"
          icon={<FileSpreadsheet className="h-4 w-4" />}
          action={
            <IconButton
              label="Actualizar contratos"
              loading={contractsState.loading}
              onClick={event => {
                event.stopPropagation();
                void contractsRefresh();
              }}
            >
              <RefreshCcw className="h-4 w-4" />
            </IconButton>
          }
        >
          <div className="mb-3 flex flex-wrap gap-2">
            {contractStatusOptions.map(status => {
              const isActive = contractStatus === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setContractStatus(status)}
                  className={`rounded-full px-3 py-1 text-[0.7rem] font-semibold capitalize transition-colors ${isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                    }`}
                >
                  {status === 'all' ? 'Todos' : status}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground">
            Selecciona el estado que quieras analizar; los detalles se revisan en la sección de
            posiciones.
          </p>
        </SidebarCard>
      ),
    },
  ];

  const sidebarTotalPages = Math.max(1, Math.ceil(sidebarCards.length / SIDEBAR_PAGE_SIZE));
  const sidebarStartIndex = (sidebarPage - 1) * SIDEBAR_PAGE_SIZE;
  const sidebarVisibleCards = sidebarCards.slice(
    sidebarStartIndex,
    sidebarStartIndex + SIDEBAR_PAGE_SIZE,
  );
  const sidebarRangeStart = sidebarCards.length ? sidebarStartIndex + 1 : 0;
  const sidebarRangeEnd = Math.min(sidebarStartIndex + SIDEBAR_PAGE_SIZE, sidebarCards.length);

  return (
    <div className="min-h-full bg-background">
      <div className="mx-auto flex max-w-8xl flex-col gap-10 px-6 py-10 lg:gap-12 lg:px-12 lg:py-8">
        <div className="space-y-8">
          <header className="flex flex-col gap-6">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div className="space-y-2">
                <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Bitácora</h1>
                <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
                  Monitorea cada operación, desde el costo base hasta la utilidad neta.
                </p>
              </div>
              <button
                type="button"
                onClick={openModal}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
              >
                <Plus className="h-4 w-4" />
                Nueva posicion
              </button>
            </div>

          </header>

          {dashboard.error ? (
            <div className="rounded-3xl border border-rose-400/30 bg-rose-500/10 px-5 py-4 text-sm text-rose-500">
              {dashboard.error}
            </div>
          ) : null}

          <div className="flex flex-col gap-8 lg:flex-row">
            <aside className="flex w-full flex-col gap-4 lg:w-[420px]">
              <div className="rounded-2xl border border-border/70 bg-card/60 p-2">
                <div className="grid grid-cols-2 gap-2">
                  {(['resumen', 'reportes'] as const).map(tab => {
                    const isActive = sidebarTab === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setSidebarTab(tab)}
                        className={`rounded-2xl px-3 py-2 text-sm font-semibold transition-colors ${isActive
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                          }`}
                      >
                        {tab === 'resumen' ? 'Resumen' : 'Reportes'}
                      </button>
                    );
                  })}
                </div>
              </div>
              {sidebarTab === 'resumen' ? (
                <section className="space-y-4 rounded-3xl border border-border/50 bg-card/60 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                        Indicadores clave
                      </p>
                      <h3 className="text-lg font-semibold text-foreground">Estado del portafolio</h3>
                    </div>
                    {activeMetric && (
                      <span className="rounded-full bg-primary/10 px-3 py-1 text-[0.7rem] font-semibold text-primary">
                        {metricCards.find(card => card.key === activeMetric)?.title ?? activeMetric}
                      </span>
                    )}
                  </div>
                  <div className="max-h-145 overflow-y-auto [overflow-x:visible] pr-2 metrics-scroll">
                    <div className="grid gap-2">
                      {metricCards.map(({ key: metricKey, ...metricProps }) => (
                        <div key={metricKey} className="p-3">
                          <MetricCard
                            {...metricProps}
                            active={metricKey === activeMetric}
                            onClick={() => setActiveMetric(metricKey)}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              ) : (
                <>
                  <div className="flex items-center justify-between rounded-2xl border border-border/60 bg-card/60 px-4 py-2 text-xs font-semibold text-muted-foreground">
                    <span>
                      Filtros {sidebarRangeStart}-{sidebarRangeEnd} de {sidebarCards.length}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSidebarPage(page => Math.max(1, page - 1))}
                        disabled={sidebarPage === 1}
                        className="rounded-full border border-border/60 p-1 text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground disabled:opacity-40"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSidebarPage(page => Math.min(sidebarTotalPages, page + 1))}
                        disabled={sidebarPage >= sidebarTotalPages}
                        className="rounded-full border border-border/60 p-1 text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground disabled:opacity-40"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {sidebarVisibleCards.map(card => (
                      <div key={card.key}>{card.node}</div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="rounded-2xl border border-border/60 px-4 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                  >
                    Reset filtros
                  </button>
                </>
              )}
            </aside>

            <section
              className={`flex-1 ${sidebarTab === 'resumen'
                ? 'max-h-[calc(100vh-220px)] overflow-hidden'
                : 'space-y-6'
                }`}
            >
              {sidebarTab === 'resumen' ? (
                <div className="flex h-full flex-col gap-6">
                  <div className="flex-shrink-0">
                    <MetricDetailPanel
                      metricKey={activeMetric}
                      totals={summaryTotals}
                      insights={insights}
                      valuations={dashboard.valuation}
                      expiringOptions={dashboard.report?.expiringThisWeek ?? []}
                      freeForOptions={freeForOptions}
                      expiringSoonCount={expiringSoonCount}
                      startingBalance={filteredStartingBalance}
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between -mt-5">
                    <div>
                      <h2 className="text-xl font-semibold text-white">Posiciones Activas</h2>
                      <p className="text-sm text-muted-foreground">
                        Gestiona tus posiciones agrupadas por instrumento.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleSyncWatchlist}
                        disabled={isWatchlistCreating || positionsByInstrument.length === 0}
                        className="flex items-center gap-2 rounded-lg border border-white/10 bg-gray-900/50 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-white/10 disabled:opacity-50"
                        title={
                          portfolioWatchlist
                            ? "Actualizar Watchlist 'Mi Portafolio'"
                            : 'Crear Watchlist desde esta vista'
                        }
                      >
                        <Eye className="h-4 w-4" />
                        {isWatchlistCreating
                          ? 'Guardando...'
                          : portfolioWatchlist
                            ? 'Actualizar WL'
                            : 'Crear WL'}
                      </button>
                      <ViewToggle view={viewMode} onChange={setViewMode} />
                    </div>
                  </div>

                  <div className="max-h-[calc(100vh-290px)] overflow-auto pr-1">
                    {dashboard.loading ? (
                      <div className="grid gap-4 lg:grid-cols-2">
                        <Skeleton height="h-56" />
                        <Skeleton height="h-56" />
                      </div>
                    ) : positionsByInstrument.length === 0 ? (
                      <EmptyState message="No se encontraron posiciones con los filtros aplicados." />
                    ) : viewMode === 'grid' ? (
                      <>
                        <div className="p-2 grid gap-4 md:grid-cols-2">
                          {paginatedPositions.map(group => (
                            <PositionGroupCard key={group.instrumentId} group={group} />
                          ))}
                        </div>
                        <Pagination
                          currentPage={currentPage}
                          totalPages={totalPages}
                          onPageChange={setCurrentPage}
                        />
                      </>
                    ) : (
                      <PositionsTable positionsByInstrument={positionsByInstrument} />
                    )}
                  </div>
                </>
              )}
            </section>
          </div>
        </div>
      </div>
      <CreatePositionModal
        open={modalOpen}
        onClose={closeModal}
        onCreated={handleRefreshAfterCreate}
        profile={filters.profile}
        defaultAccount={filters.accountCode !== 'all' ? filters.accountCode : null}
        instruments={instrumentsDirectory.instruments}
        accounts={fetchedAccounts}
        refreshInstruments={instrumentsDirectory.refresh}
      />

      <ChoiceModal
        title="Seleccionar cuenta"
        description="Elige la cuenta que deseas analizar."
        open={activeModal === 'account'}
        onClose={() => setActiveModal(null)}
        value={filters.accountCode}
        options={accountOptions}
        onSelect={value => {
          handleFilterChange('accountCode', value);
          setActiveModal(null);
        }}
      />

      <ChoiceModal
        title="Filtrar por fuente"
        description="Decide si quieres ver operaciones manuales, autom�ticas o ambas."
        open={activeModal === 'source'}
        onClose={() => setActiveModal(null)}
        value={filters.source}
        options={sourceOptions}
        onSelect={value => {
          handleFilterChange('source', value);
          setActiveModal(null);
        }}
      />

      <ChoiceModal
        title="Tipo de activo"
        description="Mantente enfocado en el activo adecuado."
        open={activeModal === 'asset'}
        onClose={() => setActiveModal(null)}
        value={filters.assetType}
        options={assetOptions}
        onSelect={value => {
          handleFilterChange('assetType', value);
          setActiveModal(null);
        }}
      />
    </div>
  );
}
