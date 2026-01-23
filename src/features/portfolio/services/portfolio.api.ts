import { apiClient } from '@/core/api/client';
import { endpoints } from '@/core/api/endpoints';
export type { Account, AccountDto } from '@/features/accounts/services/accounts.api';
export { fetchAccounts } from '@/features/accounts/services/accounts.api';

export type PortfolioProfile = 'real' | 'paper';

export type PortfolioPositionDto = {
  id: number;
  profile: PortfolioProfile;
  account_code: string;
  instrument_id: number;
  symbol: string;
  name: string;
  asset_type: string;
  currency: string;
  trade_date: string;
  purchase_value: number;
  premium_received: number | null;
  premium_date: string | null;
  quantity: number | null;
  manual: boolean;
  source: string | null;
  notes: string | null;
  commission: number;
  fees: number;
  op_kind: string | null;
  entry_strike: number | null;
  option_right: string | null;
  option_expiry: string | null;
  contracts: number | null;
  option_multiplier: number | null;
  created_at: string;
  updated_at: string;
};

export type PortfolioPosition = {
  id: number;
  profile: PortfolioProfile;
  accountCode: string;
  instrumentId: number;
  symbol: string;
  name: string;
  assetType: string;
  currency: string;
  tradeDate: string;
  purchaseValue: number;
  premiumReceived: number | null;
  premiumDate: string | null;
  quantity: number | null;
  manual: boolean;
  source: string | null;
  notes: string | null;
  commission: number;
  fees: number;
  opKind: string | null;
  entryStrike: number | null;
  optionRight: string | null;
  optionExpiry: string | null;
  contracts: number | null;
  optionMultiplier: number | null;
  createdAt: string;
  updatedAt: string;
};

export type PortfolioValuationDto = {
  instrument_id: number;
  symbol: string;
  name: string;
  shares: number;
  stock_cost_outflow: number;
  net_premiums_cc: number;
  adjusted_cost_basis: number;
  avg_basis_per_share: number;
  total_commissions: number;
  total_fees: number;
  last_cc_strike: number | null;
  expected_assignment_proceeds: number | null;
  expected_gross_profit: number | null;
  taxes: number;
  expected_net_profit: number | null;
  last_price: number | null;
  market_value: number | null;
  unrealized_pnl_vs_basis: number | null;
  unrealized_pnl_vs_stock_cost: number | null;
  realized_pnl: number | null;
  is_closed_position: boolean;
};

export type PortfolioValuation = {
  instrumentId: number;
  symbol: string;
  name: string;
  shares: number;
  stockCostOutflow: number;
  netPremiumsCc: number;
  adjustedCostBasis: number;
  avgBasisPerShare: number;
  totalCommissions: number;
  totalFees: number;
  lastCcStrike: number | null;
  expectedAssignmentProceeds: number | null;
  expectedGrossProfit: number | null;
  taxes: number;
  expectedNetProfit: number | null;
  lastPrice: number | null;
  marketValue: number | null;
  unrealizedPnlVsBasis: number | null;
  unrealizedPnlVsStockCost: number | null;
  realizedPnl: number | null;
  isClosedPosition: boolean;
};

export type PortfolioReportTotalsDto = {
  valor_libro_total: number;
  valor_asignacion_total: number;
  utilidad_potencial_total: number;
  comisiones_totales: number;
  fees_totales: number;
  impuestos_totales: number;
  comisiones_aplicadas_en_utilidad: number;
  fees_aplicados_en_utilidad: number;
  impuestos_aplicados_en_utilidad: number;
  utilidad_neta_total: number;
  realized_pnl_total: number;
  promedio_ponderado_costo_accion: number;
  market_value_total: number;
  unrealized_pnl_total_vs_basis: number;
  unrealized_pnl_total_vs_stock_cost: number;
};


export type PortfolioReportItemDto = PortfolioValuationDto;

export type PortfolioReportDto = {
  profile: PortfolioProfile;
  account_code: string | null;
  tax_rate: number;
  page: number;
  page_size: number;
  total_items: number;
  totals: PortfolioReportTotalsDto;
  insights: PortfolioReportInsightsDto;
  free_for_options: number;
  expiring_this_week: ExpiringOptionDto[];
  high_growth_candidates: PortfolioReportItemDto[];
  items: PortfolioReportItemDto[];
  current_balance_total?: number | null;
  deposits_total?: number | null;
  pnl_vs_deposits?: number | null;
};

export type PortfolioReportInsightDto = {
  instrument_id: number;
  symbol: string;
  name: string;
  metric_name: string;
  metric_value: number;
};

export type PortfolioReportInsightsDto = {
  best_valued: PortfolioReportInsightDto | null;
  best_performance: PortfolioReportInsightDto | null;
  most_risky: PortfolioReportInsightDto | null;
};

export type PortfolioReportInsight = {
  instrumentId: number;
  symbol: string;
  name: string;
  metricName: string;
  metricValue: number;
};

export type PortfolioReportInsights = {
  bestValued: PortfolioReportInsight | null;
  bestPerformance: PortfolioReportInsight | null;
  mostRisky: PortfolioReportInsight | null;
};

export type ExpiringOptionDto = {
  opt_id: number;
  symbol: string;
  strike: number;
  expiry: string;
  op_kind: string;
  contracts: number;
  multiplier: number;
  days_to_expiry: number;
  source: string;
};

export type ExpiringOption = {
  id: number;
  symbol: string;
  strike: number;
  expiry: string;
  kind: string;
  contracts: number;
  multiplier: number;
  daysToExpiry: number;
  source: string;
};

export type EquityLotDto = {
  id: number;
  profile: PortfolioProfile;
  account_code: string;
  instrument_id: number;
  symbol: string;
  name: string;
  currency: string;
  trade_date: string;
  quantity: number;
  price: number;
  commission: number;
  fees: number;
  manual: boolean;
  source: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type EquityLot = {
  id: number;
  profile: PortfolioProfile;
  accountCode: string;
  instrumentId: number;
  symbol: string;
  name: string;
  currency: string;
  tradeDate: string;
  quantity: number;
  price: number;
  commission: number;
  fees: number;
  manual: boolean;
  source: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateEquityLotPayload = {
  profile: PortfolioProfile;
  accountCode: string;
  instrumentId: number;
  symbol: string;
  name: string;
  currency: string;
  tradeDate: string;
  quantity: number;
  price: number;
  commission: number;
  fees: number;
  manual?: boolean;
  source?: string;
  notes?: string;
};

export type EquityTransactionAllocation = {
  buyLotId: number;
  shares: number;
};

export type EquityTransactionInput = {
  profile: PortfolioProfile;
  accountCode: string;
  instrumentId: number;
  symbol: string;
  name: string;
  currency: string;
  tradeDate: string;
  quantity: number;
  price: number;
  commission: number;
  fees: number;
  manual?: boolean;
  source?: string;
  notes?: string;
};

export type CreateEquityTransactionPayload = {
  tx: EquityTransactionInput;
  allocations: EquityTransactionAllocation[];
  taxRate?: number;
  fifoIfMissing?: boolean;
  withPrices?: boolean;
};

export type FetchEquityLotsParams = {
  profile?: PortfolioProfile;
  accountCode?: string;
  instrumentId?: number;
};

export type FetchAvailableEquityBuysParams = {
  profile: PortfolioProfile;
  accountCode?: string;
  instrumentId?: number;
  symbol?: string;
  withPrices?: boolean;
  taxRate?: number;
};

export type EquityAvailableLotDto = {
  buy_lot_id: number;
  instrument_id: number;
  symbol: string;
  name: string;
  currency: string;
  trade_date: string;
  shares_available: number;
  price: number;
};

export type EquityAvailableLot = {
  buyLotId: number;
  instrumentId: number;
  symbol: string;
  name: string;
  currency: string;
  tradeDate: string;
  sharesAvailable: number;
  price: number;
};

export type EquityBuysOverviewDto = {
  total_shares: number;
  total_cost: number;
  open_lots: number;
  realized_pnl: number;
};

export type EquityBuysOverview = {
  totalShares: number;
  totalCost: number;
  openLots: number;
  realizedPnl: number;
};

export type OptionContractDto = {
  id?: number;
  opt_id?: number;
  profile: PortfolioProfile;
  account_code: string;
  symbol: string;
  option_symbol: string;
  currency?: string;
  option_right: 'C' | 'P';
  strike: number;
  expiry: string;
  contracts: number;
  multiplier: number;
  entry_price: number;
  commission: number;
  fees: number;
  status: string;
  strategy: string | null;
  premium_date?: string | null;
  created_at: string;
  updated_at: string;
};

export type OptionContract = {
  id: number;
  profile: PortfolioProfile;
  accountCode: string;
  symbol: string;
  optionSymbol: string;
  currency?: string;
  optionRight: 'C' | 'P';
  strike: number;
  expiry: string;
  contracts: number;
  multiplier: number;
  entryPrice: number;
  commission: number;
  fees: number;
  status: string;
  strategy: string | null;
  premiumDate?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type OpenOptionExpirationDto = {
  symbol: string;
  name: string;
  strike: number;
  expiry: string;
};

export type OpenOptionExpiration = {
  symbol: string;
  name: string;
  strike: number;
  expiry: string;
};

export type CreateCoveredCallPayload = {
  profile: PortfolioProfile;
  accountCode: string;
  symbol: string;
  optionSymbol: string;
  strike: number;
  expiry: string;
  contracts: number;
  multiplier: number;
  entryPrice: number;
  commission: number;
  fees: number;
  notes?: string;
  allocations?: EquityTransactionAllocation[];
  fifoIfMissing?: boolean;
};

export type CreateCashSecuredPutPayload = {
  profile: PortfolioProfile;
  accountCode: string;
  symbol: string;
  optionSymbol: string;
  optionRight?: 'P';
  strike: number;
  expiry: string;
  contracts: number;
  multiplier: number;
  entryPrice: number;
  premiumDate?: string;
  commission: number;
  fees: number;
  notes?: string;
};

export type AssignCoveredCallPayload = {
  tradeDate: string;
  commission: number;
  fees: number;
  notes?: string;
  taxRate?: number;
};

export type AssignCashSecuredPutPayload = {
  tradeDate: string;
  commission: number;
  fees: number;
  notes?: string;
  instrumentId?: number | null;
  symbol?: string | null;
  name?: string | null;
  currency: string;
};

export type RollOptionContractPayload = {
  closePrice: number;
  closeCommission: number;
  closeFees: number;
  closeNotes?: string;
  reuseCover?: boolean;
  fifoIfMissing?: boolean;
  newContract: Omit<CreateCoveredCallPayload, 'notes' | 'allocations' | 'fifoIfMissing'> & {
    optionRight: 'C' | 'P';
    notes?: string;
  };
};

export type PortfolioReportTotals = {
  bookValueTotal: number;
  assignmentValueTotal: number;
  potentialProfitTotal: number;
  totalCommissions: number;
  totalFees: number;
  totalTaxes: number;
  netProfitTotal: number;
  weightedAverageCost: number;
  marketValueTotal: number;
  unrealizedPnlTotalVsBasis: number;
  unrealizedPnlTotalVsStockCost: number;
  possibleGrossTotal: number;
};

export type PortfolioReport = {
  profile: PortfolioProfile;
  accountCode: string | null;
  taxRate: number;
  page: number;
  pageSize: number;
  totalItems: number;
  totals: PortfolioReportTotals;
  insights: PortfolioReportInsights;
  freeForOptions: number;
  expiringThisWeek: ExpiringOption[];
  highGrowthCandidates: PortfolioValuation[];
  items: PortfolioValuation[];
  currentBalanceTotal?: number | null;
  depositsTotal?: number | null;
  pnlVsDeposits?: number | null;
};

export type InstrumentDto = {
  id: number;
  symbol: string;
  name: string;
  type: string;
  currency: string;
};

export type Instrument = {
  id: number;
  symbol: string;
  name: string;
  type: string;
  currency: string;
};

export type FetchPositionsParams = {
  profile: PortfolioProfile;
  accountCode?: string;
  instrumentId?: number;
  manual?: boolean;
  source?: string;
};

export type FetchValuationParams = {
  profile: PortfolioProfile;
  accountCode?: string;
  taxRate?: number;

};

export type FetchReportParams = {
  profile: PortfolioProfile;
  accountCode?: string;
  taxRate?: number;
};

export type CreatePositionPayload = {
  profile: PortfolioProfile;
  account_code: string;
  instrument_id: number;
  symbol: string;
  name: string;
  asset_type: string;
  currency: string;
  trade_date: string;
  purchase_value: number;
  quantity: number | null;
  manual: boolean;
  source?: string | null;
  notes?: string | null;
  premium_received?: number | null;
  premium_date?: string | null;
  op_kind?: string | null;
  entry_strike?: number | null;
  option_right?: string | null;
  option_expiry?: string | null;
  contracts?: number | null;
  option_multiplier?: number | null;
  commission?: number | null;
  fees?: number | null;
};


export type CreateInstrumentPayload = {
  symbol: string;
  name: string;
  type: string;
  currency: string;
};


function mapPosition(dto: PortfolioPositionDto): PortfolioPosition {
  return {
    id: dto.id,
    profile: dto.profile,
    accountCode: dto.account_code,
    instrumentId: dto.instrument_id,
    symbol: dto.symbol,
    name: dto.name,
    assetType: dto.asset_type,
    currency: dto.currency,
    tradeDate: dto.trade_date,
    purchaseValue: dto.purchase_value,
    premiumReceived: dto.premium_received,
    premiumDate: dto.premium_date,
    quantity: dto.quantity,
    manual: dto.manual,
    source: dto.source,
    notes: dto.notes,
    commission: dto.commission,
    fees: dto.fees,
    opKind: dto.op_kind,
    entryStrike: dto.entry_strike,
    optionRight: dto.option_right,
    optionExpiry: dto.option_expiry,
    contracts: dto.contracts,
    optionMultiplier: dto.option_multiplier,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

function mapValuation(dto: PortfolioValuationDto): PortfolioValuation {
  return {
    instrumentId: dto.instrument_id,
    symbol: dto.symbol,
    name: dto.name,
    shares: dto.shares,
    stockCostOutflow: dto.stock_cost_outflow,
    netPremiumsCc: dto.net_premiums_cc,
    adjustedCostBasis: dto.adjusted_cost_basis,
    avgBasisPerShare: dto.avg_basis_per_share,
    totalCommissions: dto.total_commissions,
    totalFees: dto.total_fees,
    lastCcStrike: dto.last_cc_strike,
    expectedAssignmentProceeds: dto.expected_assignment_proceeds,
    expectedGrossProfit: dto.expected_gross_profit,
    taxes: dto.taxes,
    expectedNetProfit: dto.expected_net_profit,
    lastPrice: dto.last_price,
    marketValue: dto.market_value,
    unrealizedPnlVsBasis: dto.unrealized_pnl_vs_basis,
    unrealizedPnlVsStockCost: dto.unrealized_pnl_vs_stock_cost,
    realizedPnl: dto.realized_pnl,
    isClosedPosition: dto.is_closed_position,
  };
}

function mapReportInsight(dto: PortfolioReportInsightDto | null): PortfolioReportInsight | null {
  if (!dto) return null;
  return {
    instrumentId: dto.instrument_id,
    symbol: dto.symbol,
    name: dto.name,
    metricName: dto.metric_name,
    metricValue: dto.metric_value,
  };
}

function mapReportInsights(dto?: PortfolioReportInsightsDto): PortfolioReportInsights {
  if (!dto) {
    return {
      bestValued: null,
      bestPerformance: null,
      mostRisky: null,
    };
  }
  return {
    bestValued: mapReportInsight(dto.best_valued),
    bestPerformance: mapReportInsight(dto.best_performance),
    mostRisky: mapReportInsight(dto.most_risky),
  };
}

function mapExpiringOption(dto: ExpiringOptionDto): ExpiringOption {
  return {
    id: dto.opt_id,
    symbol: dto.symbol,
    strike: dto.strike,
    expiry: dto.expiry,
    kind: dto.op_kind,
    contracts: dto.contracts,
    multiplier: dto.multiplier,
    daysToExpiry: dto.days_to_expiry,
    source: dto.source,
  };
}

function mapReport(dto: PortfolioReportDto): PortfolioReport {
  return {
    profile: dto.profile,
    accountCode: dto.account_code,
    taxRate: dto.tax_rate,
    page: dto.page,
    pageSize: dto.page_size,
    totalItems: dto.total_items,
    totals: {
      bookValueTotal: dto.totals.valor_libro_total,
      assignmentValueTotal: dto.totals.valor_asignacion_total,
      potentialProfitTotal: dto.totals.utilidad_potencial_total,
      totalCommissions: dto.totals.comisiones_totales,
      totalFees: dto.totals.fees_totales,
      totalTaxes: dto.totals.impuestos_totales,
      netProfitTotal: dto.totals.utilidad_neta_total,
      weightedAverageCost: dto.totals.promedio_ponderado_costo_accion,
      marketValueTotal: dto.totals.market_value_total,
      unrealizedPnlTotalVsBasis: dto.totals.unrealized_pnl_total_vs_basis,
      unrealizedPnlTotalVsStockCost: dto.totals.unrealized_pnl_total_vs_stock_cost,
      possibleGrossTotal: dto.totals.valor_libro_total + dto.totals.utilidad_potencial_total,
    },
    insights: mapReportInsights(dto.insights),
    freeForOptions: dto.free_for_options,
    expiringThisWeek: (dto.expiring_this_week ?? []).map(mapExpiringOption),
    highGrowthCandidates: (dto.high_growth_candidates ?? []).map(mapValuation),
    items: dto.items.map(mapValuation),
    currentBalanceTotal: dto.current_balance_total,
    depositsTotal: dto.deposits_total,
    pnlVsDeposits: dto.pnl_vs_deposits,
  };
}

function mapInstrument(dto: InstrumentDto): Instrument {
  return {
    id: dto.id,
    symbol: dto.symbol,
    name: dto.name,
    type: dto.type,
    currency: dto.currency,
  };
}

function mapEquityLot(dto: EquityLotDto): EquityLot {
  return {
    id: dto.id,
    profile: dto.profile,
    accountCode: dto.account_code,
    instrumentId: dto.instrument_id,
    symbol: dto.symbol,
    name: dto.name,
    currency: dto.currency,
    tradeDate: dto.trade_date,
    quantity: dto.quantity,
    price: dto.price,
    commission: dto.commission,
    fees: dto.fees,
    manual: dto.manual,
    source: dto.source,
    notes: dto.notes,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

function mapEquityAvailableLot(dto: EquityAvailableLotDto): EquityAvailableLot {
  return {
    buyLotId: dto.buy_lot_id,
    instrumentId: dto.instrument_id,
    symbol: dto.symbol,
    name: dto.name,
    currency: dto.currency,
    tradeDate: dto.trade_date,
    sharesAvailable: dto.shares_available,
    price: dto.price,
  };
}

function mapEquityBuysOverview(dto?: EquityBuysOverviewDto): EquityBuysOverview {
  return {
    totalShares: dto?.total_shares ?? 0,
    totalCost: dto?.total_cost ?? 0,
    openLots: dto?.open_lots ?? 0,
    realizedPnl: dto?.realized_pnl ?? 0,
  };
}

function mapOptionContract(dto: OptionContractDto): OptionContract {
  return {
    id: dto.opt_id ?? dto.id ?? 0,
    profile: dto.profile,
    accountCode: dto.account_code,
    symbol: dto.symbol,
    optionSymbol: dto.option_symbol,
    currency: dto.currency,
    optionRight: dto.option_right,
    strike: dto.strike,
    expiry: dto.expiry,
    contracts: dto.contracts,
    multiplier: dto.multiplier,
    entryPrice: dto.entry_price,
    commission: dto.commission,
    fees: dto.fees,
    status: dto.status,
    strategy: dto.strategy,
    premiumDate: dto.premium_date ?? undefined,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

function mapEquityTransactionInput(input: EquityTransactionInput) {
  return {
    profile: input.profile,
    account_code: input.accountCode,
    instrument_id: input.instrumentId,
    symbol: input.symbol,
    name: input.name,
    currency: input.currency,
    trade_date: input.tradeDate,
    quantity: input.quantity,
    price: input.price,
    commission: input.commission,
    fees: input.fees,
    manual: input.manual ?? true,
    source: input.source ?? 'manual',
    notes: input.notes,
  };
}

export async function fetchPortfolioPositions(params: FetchPositionsParams): Promise<PortfolioPosition[]> {
  const { data } = await apiClient.get<PortfolioPositionDto[]>(endpoints.portfolio.positions(), {
    params: {
      profile: params.profile,
      account_code: params.accountCode,
      instrument_id: params.instrumentId,
      manual: typeof params.manual === 'boolean' ? Number(params.manual) : undefined,
      source: params.source,
    },
  });
  return data.map(mapPosition);
}

export async function createPortfolioPosition(payload: CreatePositionPayload): Promise<PortfolioPosition> {
  const { data } = await apiClient.post<PortfolioPositionDto>(endpoints.portfolio.positions(), payload);
  return mapPosition(data);
}

export async function fetchPortfolioValuation(params: FetchValuationParams): Promise<PortfolioValuation[]> {
  const { data } = await apiClient.get<PortfolioValuationDto[]>(endpoints.portfolio.valuation(), {
    params: {
      profile: params.profile,
      account_code: params.accountCode,
      tax_rate: params.taxRate,
      with_prices: true
    },
  });
  return data.map(mapValuation);
}

export async function fetchPortfolioReport(params: FetchReportParams): Promise<PortfolioReport> {
  const { data } = await apiClient.get<PortfolioReportDto>(endpoints.portfolio.accountReport(), {
    params: {
      profile: params.profile,
      account_code: params.accountCode,
      tax_rate: params.taxRate,
      with_prices: true,
    },
  });
  return mapReport(data);
}

export async function fetchInstruments(): Promise<Instrument[]> {
  const { data } = await apiClient.get<InstrumentDto[]>(endpoints.instruments.list());
  return data.map(mapInstrument);
}

export async function fetchEquityLots(params?: FetchEquityLotsParams): Promise<EquityLot[]> {
  const { data } = await apiClient.get<EquityLotDto[]>(endpoints.portfolio.equitiesLots(), {
    params: {
      profile: params?.profile,
      account_code: params?.accountCode,
      instrument_id: params?.instrumentId,
    },
  });
  return (data ?? []).map(mapEquityLot);
}

export async function createEquityLot(payload: CreateEquityLotPayload): Promise<EquityLot> {
  const { data } = await apiClient.post<EquityLotDto>(endpoints.portfolio.equitiesLots(), {
    profile: payload.profile,
    account_code: payload.accountCode,
    instrument_id: payload.instrumentId,
    symbol: payload.symbol,
    name: payload.name,
    currency: payload.currency,
    trade_date: payload.tradeDate,
    quantity: payload.quantity,
    price: payload.price,
    commission: payload.commission,
    fees: payload.fees,
    manual: payload.manual ?? true,
    source: payload.source ?? 'manual',
    notes: payload.notes,
  });
  return mapEquityLot(data);
}

export async function createEquityTransaction(payload: CreateEquityTransactionPayload): Promise<void> {
  await apiClient.post(endpoints.portfolio.equitiesTransactions(), {
    tx: mapEquityTransactionInput(payload.tx),
    allocations: payload.allocations.map(allocation => ({
      buy_lot_id: allocation.buyLotId,
      shares: allocation.shares,
    })),
    tax_rate: payload.taxRate,
    fifo_if_missing: payload.fifoIfMissing,
    with_prices: payload.withPrices,
  });
}

export async function fetchAvailableEquityBuys(
  params: FetchAvailableEquityBuysParams,
): Promise<EquityAvailableLot[]> {
  const { data } = await apiClient.get<EquityAvailableLotDto[]>(
    endpoints.portfolio.equitiesBuysAvailable(),
    {
      params: {
        profile: params.profile,
        account_code: params.accountCode,
        instrument_id: params.instrumentId,
        symbol: params.symbol,
        with_prices: params.withPrices,
        tax_rate: params.taxRate,
      },
    },
  );
  return (data ?? []).map(mapEquityAvailableLot);
}

export async function fetchEquityBuysOverview(
  params: FetchAvailableEquityBuysParams,
): Promise<EquityBuysOverview> {
  const { data } = await apiClient.get<EquityBuysOverviewDto>(
    endpoints.portfolio.equitiesBuysOverview(),
    {
      params: {
        profile: params.profile,
        account_code: params.accountCode,
        instrument_id: params.instrumentId,
        symbol: params.symbol,
        with_prices: params.withPrices,
        tax_rate: params.taxRate,
      },
    },
  );
  return mapEquityBuysOverview(data);
}

export async function getOpenOptionExpirations(): Promise<OpenOptionExpiration[]> {
  const { data } = await apiClient.get<OpenOptionExpirationDto[]>(endpoints.portfolio.optionsOpenExpirations());
  return (data ?? []).map(item => ({
    symbol: item.symbol,
    name: item.name,
    strike: item.strike,
    expiry: item.expiry,
  }));
}

export async function createCoveredCall(payload: CreateCoveredCallPayload): Promise<OptionContract> {
  const { data } = await apiClient.post<OptionContractDto>(endpoints.portfolio.optionsCc(), {
    profile: payload.profile,
    account_code: payload.accountCode,
    symbol: payload.symbol,
    option_symbol: payload.optionSymbol,
    option_right: 'C',
    strike: payload.strike,
    expiry: payload.expiry,
    contracts: payload.contracts,
    multiplier: payload.multiplier,
    entry_price: payload.entryPrice,
    commission: payload.commission,
    fees: payload.fees,
    notes: payload.notes,
    allocations: payload.allocations?.map(allocation => ({
      buy_lot_id: allocation.buyLotId,
      shares: allocation.shares,
    })),
    fifo_if_missing: payload.fifoIfMissing,
  });
  return mapOptionContract(data);
}

export async function createCashSecuredPut(payload: CreateCashSecuredPutPayload): Promise<OptionContract> {
  const { data } = await apiClient.post<OptionContractDto>(endpoints.portfolio.optionsCsp(), {
    profile: payload.profile,
    account_code: payload.accountCode,
    symbol: payload.symbol,
    option_symbol: payload.optionSymbol,
    option_right: payload.optionRight ?? 'P',
    strike: payload.strike,
    expiry: payload.expiry,
    contracts: payload.contracts,
    multiplier: payload.multiplier,
    entry_price: payload.entryPrice,
    premium_date: payload.premiumDate,
    commission: payload.commission,
    fees: payload.fees,
    notes: payload.notes,
  });
  return mapOptionContract(data);
}

export async function assignCoveredCall(
  contractId: number | string,
  payload: AssignCoveredCallPayload,
): Promise<OptionContract> {
  const { data } = await apiClient.post<OptionContractDto>(
    endpoints.portfolio.optionsCcAssign(contractId),
    {
      trade_date: payload.tradeDate,
      commission: payload.commission,
      fees: payload.fees,
      notes: payload.notes,
      tax_rate: payload.taxRate,
    },
  );
  return mapOptionContract(data);
}

export async function assignCashSecuredPut(
  contractId: number,
  payload: AssignCashSecuredPutPayload,
): Promise<OptionContract> {
  const { data } = await apiClient.post<OptionContractDto>(
    endpoints.portfolio.optionsCspAssign(contractId),
    {
      trade_date: payload.tradeDate,
      commission: payload.commission,
      fees: payload.fees,
      notes: payload.notes,
      instrument_id: payload.instrumentId,
      symbol: payload.symbol,
      name: payload.name,
      currency: payload.currency,
    },
  );
  return mapOptionContract(data);
}

export async function rollOptionContract(
  contractId: number | string,
  payload: RollOptionContractPayload,
): Promise<OptionContract> {
  const { data } = await apiClient.post<OptionContractDto>(
    endpoints.portfolio.optionsRoll(contractId),
    {
      close_price: payload.closePrice,
      close_commission: payload.closeCommission,
      close_fees: payload.closeFees,
      close_notes: payload.closeNotes,
      reuse_cover: payload.reuseCover,
      fifo_if_missing: payload.fifoIfMissing,
      new_contract: {
        profile: payload.newContract.profile,
        account_code: payload.newContract.accountCode,
        symbol: payload.newContract.symbol,
        option_symbol: payload.newContract.optionSymbol,
        option_right: payload.newContract.optionRight,
        strike: payload.newContract.strike,
        expiry: payload.newContract.expiry,
        contracts: payload.newContract.contracts,
        multiplier: payload.newContract.multiplier,
        entry_price: payload.newContract.entryPrice,
        commission: payload.newContract.commission,
        fees: payload.newContract.fees,
        notes: payload.newContract.notes,
      },
    },
  );
  return mapOptionContract(data);
}

export type FetchOptionContractsParams = {
  profile?: PortfolioProfile;
  accountCode?: string;
  status?: string;
  symbol?: string;
};

export async function fetchOptionContracts(
  params?: FetchOptionContractsParams,
): Promise<OptionContract[]> {
  const { data } = await apiClient.get<OptionContractDto[]>(endpoints.portfolio.optionContracts(), {
    params: {
      profile: params?.profile,
      account_code: params?.accountCode,
      status: params?.status,
      symbol: params?.symbol,
    },
  });
  return (data ?? []).map(mapOptionContract);
}

export type CloseOptionContractPayload = {
  closePrice: number;
  closeCommission: number;
  closeFees: number;
  closeDate: string;
  closeNotes?: string;
};

export async function closeOptionContract(
  contractId: number | string,
  payload: CloseOptionContractPayload,
): Promise<void> {
  await apiClient.post(endpoints.portfolio.optionsClose(contractId), {
    close_price: payload.closePrice,
    close_commission: payload.closeCommission,
    close_fees: payload.closeFees,
    close_date: payload.closeDate,
    close_notes: payload.closeNotes,
  });
}

export type CreateBuyWritePayload = {
  stock: {
    profile: PortfolioProfile;
    accountCode: string;
    symbol: string;
    quantity: number;
    price: number;
    tradeDate: string;
    currency: string;
    manual: boolean;
    commission?: number;
    fees?: number;
    notes?: string;
  };
  option: {
    profile: PortfolioProfile;
    accountCode: string;
    symbol: string;
    optionSymbol: string;
    strike: number;
    expiry: string;
    optionRight: 'C' | 'P';
    contracts: number;
    multiplier: number;
    entryPrice: number;
    premiumDate: string;
    manual: boolean;
    commission?: number;
    fees?: number;
    notes?: string;
  };
};

export async function createBuyWrite(payload: CreateBuyWritePayload): Promise<void> {
  await apiClient.post(endpoints.portfolio.buyWrite(), {
    stock: {
      profile: payload.stock.profile,
      account_code: payload.stock.accountCode,
      symbol: payload.stock.symbol,
      quantity: payload.stock.quantity,
      price: payload.stock.price,
      trade_date: payload.stock.tradeDate,
      currency: payload.stock.currency,
      manual: payload.stock.manual,
      commission: payload.stock.commission,
      fees: payload.stock.fees,
      notes: payload.stock.notes,
    },
    option: {
      profile: payload.option.profile,
      account_code: payload.option.accountCode,
      symbol: payload.option.symbol,
      option_symbol: payload.option.optionSymbol,
      strike: payload.option.strike,
      expiry: payload.option.expiry,
      option_right: payload.option.optionRight,
      contracts: payload.option.contracts,
      multiplier: payload.option.multiplier,
      entry_price: payload.option.entryPrice,
      premium_date: payload.option.premiumDate,
      manual: payload.option.manual,
      commission: payload.option.commission,
      fees: payload.option.fees,
      notes: payload.option.notes,
    },
  });
}

export async function createInstrument(payload: CreateInstrumentPayload): Promise<Instrument> {
  const { data } = await apiClient.post<InstrumentDto>(endpoints.instruments.list(), payload);
  return mapInstrument(data);
}
