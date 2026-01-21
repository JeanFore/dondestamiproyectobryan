import type { AccountBalance } from '@/features/accounts/services/accounts.api';
import { formatCurrency, formatPercent, formatDate } from '@/features/portfolio/utils/formatting';

type Props = {
  balances: AccountBalance[];
  loading?: boolean;
  error?: string | null;
};

export function AccountBalancesTable({ balances, loading, error }: Props) {
  return (
    <div className="rounded-3xl border border-border/60 bg-card/70 p-4 shadow-inner">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Balances</h3>
          <p className="text-sm text-muted-foreground">Snapshots sincronizados con IBKR</p>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 h-24 animate-pulse rounded-2xl bg-muted/20" />
      ) : error ? (
        <p className="mt-4 text-sm text-rose-400">{error}</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-widest text-muted-foreground">
                <th className="pb-2 font-medium">Cuenta</th>
                <th className="pb-2 font-medium">Currency</th>
                <th className="pb-2 font-medium text-right">Balance actual</th>
                <th className="pb-2 font-medium text-right">Disponibles</th>
                <th className="pb-2 font-medium text-right">Buying Power</th>
                <th className="pb-2 font-medium text-right">Mant. Margin</th>
                <th className="pb-2 font-medium text-right">Última actualización</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {balances.map(balance => (
                <tr key={`${balance.ibAccount}-${balance.currency}`} className="text-foreground/90">
                  <td className="py-3 font-semibold">{balance.ibAccount}</td>
                  <td className="py-3">{balance.currency}</td>
                  <td className="py-3 text-right">
                    {balance.currentBalance !== null
                      ? formatCurrency(balance.currentBalance, balance.currency)
                      : '-'}
                  </td>
                  <td className="py-3 text-right">
                    {balance.availableFunds !== null && balance.currentBalance !== null
                      ? `${formatCurrency(balance.availableFunds, balance.currency)} (${formatPercent(
                          balance.availableFunds / Math.max(balance.currentBalance, 1),
                        )})`
                      : '-'}
                  </td>
                  <td className="py-3 text-right">
                    {balance.buyingPower !== null
                      ? formatCurrency(balance.buyingPower, balance.currency)
                      : '-'}
                  </td>
                  <td className="py-3 text-right">
                    {balance.maintenanceMargin !== null
                      ? formatCurrency(balance.maintenanceMargin, balance.currency)
                      : '-'}
                  </td>
                  <td className="py-3 text-right text-xs text-muted-foreground">
                    {formatDate(balance.lastUpdate)}
                  </td>
                </tr>
              ))}
              {balances.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-sm text-muted-foreground">
                    No encontramos balances para los filtros actuales.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
