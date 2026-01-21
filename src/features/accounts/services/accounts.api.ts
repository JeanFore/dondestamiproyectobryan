import { apiClient } from '@/core/api/client';
import { endpoints } from '@/core/api/endpoints';

type NumericLike = number | string | null | undefined;

const toNumber = (value: NumericLike, fallback: number | null = null): number | null => {
  if (value === null || value === undefined) {
    return fallback;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : fallback;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

// #region Accounts & balances

export type AccountDto = {
  id: number;
  ib_account: string;
  alias: string;
  base_currency: string;
  created_at: string;
  updated_at: string;
  starting_balance: string;
  current_balance: string;
};

export type Account = {
  id: number;
  ibAccount: string;
  alias: string;
  baseCurrency: string;
  createdAt: string;
  updatedAt: string;
  startingBalance: number;
  currentBalance: number;
};

const mapAccount = (dto: AccountDto): Account => ({
  id: dto.id,
  ibAccount: dto.ib_account,
  alias: dto.alias,
  baseCurrency: dto.base_currency,
  createdAt: dto.created_at,
  updatedAt: dto.updated_at,
  startingBalance: Number(dto.starting_balance),
  currentBalance: Number(dto.current_balance),
});

export async function fetchAccounts(): Promise<Account[]> {
  const { data } = await apiClient.get<AccountDto[]>(endpoints.accounts.list());
  return (data ?? []).map(mapAccount);
}

export type CreateAccountPayload = {
  ibAccount: string;
  alias: string;
  baseCurrency: string;
  startingBalance: number;
  currentBalance: number;
};

export async function createAccount(payload: CreateAccountPayload): Promise<Account> {
  const body = {
    ib_account: payload.ibAccount,
    alias: payload.alias,
    base_currency: payload.baseCurrency,
    starting_balance: payload.startingBalance,
    current_balance: payload.currentBalance,
  };
  const { data } = await apiClient.post<AccountDto>(endpoints.accounts.broker(), body);
  return mapAccount(data);
}

export type UpdateAccountPayload = {
  alias?: string;
  baseCurrency?: string;
  startingBalance?: number;
  currentBalance?: number;
};

export async function updateAccount(ibAccount: string, payload: UpdateAccountPayload): Promise<Account> {
  const body: Record<string, unknown> = {};
  if (payload.alias !== undefined) body.alias = payload.alias;
  if (payload.baseCurrency !== undefined) body.base_currency = payload.baseCurrency;
  if (payload.startingBalance !== undefined) body.starting_balance = payload.startingBalance;
  if (payload.currentBalance !== undefined) body.current_balance = payload.currentBalance;

  const { data } = await apiClient.patch<AccountDto>(endpoints.accounts.detail(ibAccount), body);
  return mapAccount(data);
}

export type AccountBalanceDto = {
  id?: number;
  ib_account: string;
  currency: string;
  current_balance?: NumericLike;
  starting_balance?: NumericLike;
  cash_balance?: NumericLike;
  buying_power?: NumericLike;
  net_liquidation_value?: NumericLike;
  maintenance_margin?: NumericLike;
  available_funds?: NumericLike;
  fx_rate_to_base?: NumericLike;
  amount_base?: NumericLike;
  created_at?: string;
  updated_at?: string;
  raw_json?: Record<string, unknown> | null;
  [key: string]: unknown;
};

export type AccountBalance = {
  id?: number;
  ibAccount: string;
  currency: string;
  currentBalance: number | null;
  startingBalance: number | null;
  cashBalance: number | null;
  buyingPower: number | null;
  maintenanceMargin: number | null;
  netLiquidity: number | null;
  availableFunds: number | null;
  fxRateToBase: number | null;
  amountBase: number | null;
  lastUpdate: string | null;
  raw: Record<string, unknown>;
};

const mapBalance = (dto: AccountBalanceDto): AccountBalance => ({
  id: dto.id,
  ibAccount: dto.ib_account,
  currency: dto.currency,
  currentBalance: toNumber(dto.current_balance),
  startingBalance: toNumber(dto.starting_balance),
  cashBalance: toNumber(dto.cash_balance),
  buyingPower: toNumber(dto.buying_power),
  maintenanceMargin: toNumber(dto.maintenance_margin),
  netLiquidity: toNumber(dto.net_liquidation_value),
  availableFunds: toNumber(dto.available_funds),
  fxRateToBase: toNumber(dto.fx_rate_to_base),
  amountBase: toNumber(dto.amount_base),
  lastUpdate: dto.updated_at ?? dto.created_at ?? null,
  raw: { ...dto },
});

export type FetchAccountBalancesParams = {
  ibAccount?: string;
};

export async function fetchAccountBalances(params?: FetchAccountBalancesParams): Promise<AccountBalance[]> {
  const { data } = await apiClient.get<AccountBalanceDto[]>(endpoints.accounts.balances(), {
    params: params?.ibAccount ? { ib_account: params.ibAccount } : undefined,
  });
  return (data ?? []).map(mapBalance);
}

export type UpdateCurrentBalancePayload = {
  currentBalance: number;
};

export async function updateAccountCurrentBalance(ibAccount: string, payload: UpdateCurrentBalancePayload): Promise<AccountBalance> {
  const body = { current_balance: payload.currentBalance.toString() };
  const { data } = await apiClient.patch<AccountBalanceDto>(endpoints.accounts.currentBalance(ibAccount), body);
  return mapBalance(data);
}

// #endregion

// #region Deposits

export type AccountDepositDto = {
  id: number;
  ib_account: string;
  scope: string;
  currency: string;
  amount: NumericLike;
  fx_rate_to_base: NumericLike;
  amount_base: NumericLike;
  method: string;
  status: string;
  notes?: string | null;
  raw_json?: Record<string, unknown> | null;
  posted_ts?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type AccountDeposit = {
  id: number;
  ibAccount: string;
  scope: string;
  currency: string;
  amount: number;
  fxRateToBase: number | null;
  amountBase: number | null;
  method: string;
  status: string;
  notes: string | null;
  raw: Record<string, unknown>;
  postedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};

const mapDeposit = (dto: AccountDepositDto): AccountDeposit => ({
  id: dto.id,
  ibAccount: dto.ib_account,
  scope: dto.scope,
  currency: dto.currency,
  amount: toNumber(dto.amount, 0) ?? 0,
  fxRateToBase: toNumber(dto.fx_rate_to_base),
  amountBase: toNumber(dto.amount_base),
  method: dto.method,
  status: dto.status,
  notes: dto.notes ?? null,
  raw: { ...dto },
  postedAt: dto.posted_ts ?? null,
  createdAt: dto.created_at ?? null,
  updatedAt: dto.updated_at ?? null,
});

export type FetchAccountDepositsParams = {
  ibAccount?: string;
  status?: string;
  scope?: string;
};

export async function fetchAccountDeposits(params?: FetchAccountDepositsParams): Promise<AccountDeposit[]> {
  const { data } = await apiClient.get<AccountDepositDto[]>(endpoints.accounts.deposits(), {
    params: {
      ib_account: params?.ibAccount,
      status: params?.status,
      scope: params?.scope,
    },
  });
  return (data ?? []).map(mapDeposit);
}

export async function fetchDepositsByAccount(ibAccount: string): Promise<AccountDeposit[]> {
  const { data } = await apiClient.get<AccountDepositDto[]>(endpoints.accounts.depositsByAccount(ibAccount));
  return (data ?? []).map(mapDeposit);
}

export type CreateDepositPayload = {
  ibAccount: string;
  scope: string;
  currency: string;
  amount: number;
  fxRateToBase?: number;
  amountBase?: number;
  method: string;
  status?: string;
  notes?: string;
  rawJson?: Record<string, unknown>;
  postedTs?: string;
};

export async function createDeposit(payload: CreateDepositPayload): Promise<AccountDeposit> {
  const body = {
    ib_account: payload.ibAccount,
    scope: payload.scope,
    currency: payload.currency,
    amount: payload.amount.toString(),
    fx_rate_to_base: payload.fxRateToBase?.toString(),
    amount_base: payload.amountBase?.toString(),
    method: payload.method,
    status: payload.status,
    notes: payload.notes,
    posted_ts: payload.postedTs,
    raw_json: payload.rawJson,
  };

  const { data } = await apiClient.post<AccountDepositDto>(endpoints.accounts.deposits(), body);
  return mapDeposit(data);
}

// #endregion
