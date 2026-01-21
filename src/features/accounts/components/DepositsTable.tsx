import type { AccountDeposit } from '@/features/accounts/services/accounts.api';
import { formatCurrency, formatDate } from '@/features/portfolio/utils/formatting';

type Props = {
  deposits: AccountDeposit[];
  loading?: boolean;
  error?: string | null;
};

export function DepositsTable({ deposits, loading, error }: Props) {
  return (
    <div className="rounded-3xl border border-border/60 bg-card/70 p-4 shadow-inner">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Depósitos registrados</h3>
          <p className="text-sm text-muted-foreground">Historial sincronizado/manual</p>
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
                <th className="pb-2 font-medium">Scope</th>
                <th className="pb-2 font-medium">Método</th>
                <th className="pb-2 font-medium text-right">Monto</th>
                <th className="pb-2 font-medium text-right">Monto base</th>
                <th className="pb-2 font-medium text-right">Estado</th>
                <th className="pb-2 font-medium text-right">Creado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {deposits.map(deposit => (
                <tr key={deposit.id} className="text-foreground/90">
                  <td className="py-3 font-semibold">{deposit.ibAccount}</td>
                  <td className="py-3 text-xs uppercase tracking-wide text-muted-foreground">{deposit.scope}</td>
                  <td className="py-3">{deposit.method}</td>
                  <td className="py-3 text-right">
                    {formatCurrency(deposit.amount, deposit.currency)}
                  </td>
                  <td className="py-3 text-right">
                    {deposit.amountBase ? formatCurrency(deposit.amountBase, 'USD') : '-'}
                  </td>
                  <td className="py-3 text-right">
                    <span className="rounded-full border border-border/60 px-3 py-0.5 text-xs uppercase tracking-wide">
                      {deposit.status}
                    </span>
                  </td>
                  <td className="py-3 text-right text-xs text-muted-foreground">
                    {formatDate(deposit.createdAt)}
                  </td>
                </tr>
              ))}
              {deposits.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-sm text-muted-foreground">
                    No registramos depósitos todavía.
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
