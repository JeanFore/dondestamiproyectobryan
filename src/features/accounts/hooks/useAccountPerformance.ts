import { useMemo } from 'react';
import type { Account } from '@/features/accounts/services/accounts.api';
import type { AccountBalance, AccountDeposit } from '@/features/accounts/services/accounts.api';

export type AccountPerformanceRow = {
  ibAccount: string;
  alias: string;
  currency: string;
  currentBalance: number;
  contributions: number;
  roi: number | null;
};

export type AccountPerformanceSummary = {
  totalAccounts: number;
  totalCurrentBalance: number;
  totalDeposits: number;
  roi: number | null;
  leaderboard: AccountPerformanceRow[];
};

const sum = (values: Array<number | null | undefined>): number =>
  values.reduce((acc: number, value) => (Number.isFinite(value ?? NaN) ? acc + (value as number) : acc), 0);

export function useAccountPerformance(input: {
  accounts: Account[];
  balances: AccountBalance[];
  deposits: AccountDeposit[];
}): AccountPerformanceSummary {
  return useMemo(() => {
    if (!input.accounts.length) {
      return {
        totalAccounts: 0,
        totalCurrentBalance: 0,
        totalDeposits: 0,
        roi: null,
        leaderboard: [],
      };
    }

    const balanceByAccount = new Map<string, AccountBalance>();
    input.balances.forEach(balance => balanceByAccount.set(balance.ibAccount, balance));

    const depositsByAccount = new Map<string, number>();
    input.deposits.forEach(deposit => {
      const current = depositsByAccount.get(deposit.ibAccount) ?? 0;
      depositsByAccount.set(deposit.ibAccount, current + deposit.amount);
    });

    const rows: AccountPerformanceRow[] = input.accounts.map(account => {
      const balance = balanceByAccount.get(account.ibAccount);
      const currentBalance =
        balance?.currentBalance ??
        balance?.amountBase ??
        account.currentBalance ??
        account.startingBalance ??
        0;
      const contributions =
        (account.startingBalance ?? 0) + (depositsByAccount.get(account.ibAccount) ?? 0);
      const roi =
        contributions > 0
          ? (currentBalance - contributions) / contributions
          : currentBalance > 0
            ? null
            : 0;

      return {
        ibAccount: account.ibAccount,
        alias: account.alias,
        currency: account.baseCurrency,
        currentBalance,
        contributions,
        roi,
      };
    });

    rows.sort((a, b) => (b.roi ?? -Infinity) - (a.roi ?? -Infinity));

    const totalCurrentBalance = sum(rows.map(row => row.currentBalance));
    const totalDeposits = sum(rows.map(row => row.contributions));
    const roi =
      totalDeposits > 0 ? (totalCurrentBalance - totalDeposits) / totalDeposits : null;

    return {
      totalAccounts: rows.length,
      totalCurrentBalance,
      totalDeposits,
      roi,
      leaderboard: rows,
    };
  }, [input.accounts, input.balances, input.deposits]);
}
