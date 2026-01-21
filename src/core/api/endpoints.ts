import { env } from '@/core/config/env';

function combine(base: string, path: string): string {
  const trimmedBase = base.replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (!trimmedBase) {
    return normalizedPath;
  }
  return `${trimmedBase}${normalizedPath}`;
}

function api(path: string): string {
  return combine(env.apiBaseUrl, path);
}

export const endpoints = {
  auth: {
    login: () => api('/auth/login'),
    me: () => api('/auth/me'),
    logout: () => api('/auth/logout'),
  },
  users: {
    profile: () => api('/users/profile'),
    recommendations: () => api('/users/recommendations'),
  },
  connectors: {
    list: () => api('/connectors'),
    byName: (name: string) => api(`/connectors/${encodeURIComponent(name)}`),
  },
  accounts: {
    list: () => api('/accounts'),
    broker: () => api('/accounts/broker'),
    detail: (ibAccount: string) => api(`/accounts/${encodeURIComponent(ibAccount)}`),
    balances: () => api('/accounts/balances'),
    deposits: () => api('/accounts/deposits'),
    depositsByAccount: (ibAccount: string) => api(`/accounts/${encodeURIComponent(ibAccount)}/deposits`),
    currentBalance: (ibAccount: string) => api(`/accounts/${encodeURIComponent(ibAccount)}/current-balance`),
  },
  instruments: {
    list: () => api('/instruments'),
  },
  portfolio: {
    positions: () => api('/portfolio/positions'),
    valuation: () => api('/portfolio/valuation'),
    accountReport: () => api('/portfolio/account/report'),
    accounts: () => api('/accounts'),
    equitiesLots: () => api('/portfolio/equities/lots'),
    equitiesTransactions: () => api('/portfolio/equities/tx'),
    equitiesAvailable: () => api('/portfolio/equities/buys/available'),
    equitiesBuysAvailable: () => api('/portfolio/equities/buys/available'),
    equitiesBuysOverview: () => api('/portfolio/equities/buys/overview'),
    optionsCsp: () => api('/portfolio/options/csp'),
    optionsCc: () => api('/portfolio/options/cc'),
    optionsCspAssign: (id: number | string) => api(`/portfolio/options/csp/${encodeURIComponent(id)}/assign`),
    optionsCcAssign: (id: number | string) => api(`/portfolio/options/cc/${encodeURIComponent(id)}/assign`),
    optionsRoll: (id: number | string) => api(`/portfolio/options/${encodeURIComponent(id)}/roll`),
    optionContracts: () => api('/portfolio/options/contracts'),
    optionsReport: () => api('/portfolio/options/report'),
    optionsOpenExpirations: () => api('/options/contracts/open-expirations'),
    optionsClose: (id: number | string) => api(`/portfolio/options/${encodeURIComponent(id)}/close`),
    buyWrite: () => api('/portfolio/buy-write'),
  },
  symbols: {
    search: () => api('/symbols/search'),
    related: () => api('/symbols/related'),
  },
  marketdata: {
    historical: () => api('/marketdata/historical'),
    candles: () => api('/marketdata/candles'),
  },

};

export type EndpointBuilder = typeof endpoints;
