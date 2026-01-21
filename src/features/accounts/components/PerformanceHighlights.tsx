import type { AccountPerformanceSummary } from '@/features/accounts/hooks/useAccountPerformance';
import { formatCurrency, formatPercent } from '@/features/portfolio/utils/formatting';

type Props = {
  summary: AccountPerformanceSummary;
};

export function PerformanceHighlights({ summary }: Props) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-border/60 bg-card/70 p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Cuentas</p>
          <p className="mt-2 text-3xl font-semibold">{summary.totalAccounts}</p>
        </div>
        <div className="rounded-3xl border border-border/60 bg-card/70 p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Balance agregado</p>
          <p className="mt-2 text-3xl font-semibold">{formatCurrency(summary.totalCurrentBalance)}</p>
        </div>
        <div className="rounded-3xl border border-border/60 bg-card/70 p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">ROI estimado</p>
          <p className="mt-2 text-3xl font-semibold">{formatPercent(summary.roi)}</p>
        </div>
      </div>

      <div className="rounded-3xl border border-border/60 bg-card/70 p-4 shadow-inner">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Leaderboard</h3>
            <p className="text-sm text-muted-foreground">
              Ordenado por rentabilidad sobre aportes registrados
            </p>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-widest text-muted-foreground">
                <th className="pb-2 font-medium">Cuenta</th>
                <th className="pb-2 font-medium">Alias</th>
                <th className="pb-2 font-medium text-right">Aportes</th>
                <th className="pb-2 font-medium text-right">Balance</th>
                <th className="pb-2 font-medium text-right">ROI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {summary.leaderboard.map(row => (
                <tr key={row.ibAccount}>
                  <td className="py-3 font-semibold">{row.ibAccount}</td>
                  <td className="py-3">{row.alias}</td>
                  <td className="py-3 text-right">
                    {formatCurrency(row.contributions, row.currency)}
                  </td>
                  <td className="py-3 text-right">
                    {formatCurrency(row.currentBalance, row.currency)}
                  </td>
                  <td className="py-3 text-right">
                    <span
                      className={`font-semibold ${
                        (row.roi ?? 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {formatPercent(row.roi)}
                    </span>
                  </td>
                </tr>
              ))}
              {summary.leaderboard.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-sm text-muted-foreground">
                    Aún no hay datos suficientes para calcular rendimiento.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
