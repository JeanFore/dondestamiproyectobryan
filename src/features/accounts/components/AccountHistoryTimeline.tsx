import type { AccountDeposit, AccountBalance } from '@/features/accounts/services/accounts.api';
import { formatCurrency, formatDate } from '@/features/portfolio/utils/formatting';

type Props = {
  deposits: AccountDeposit[];
  balances: AccountBalance[];
};

export function AccountHistoryTimeline({ deposits, balances }: Props) {
  const events = [
    ...deposits.map(deposit => ({
      id: `deposit-${deposit.id}`,
      date: deposit.createdAt ?? deposit.updatedAt ?? null,
      title: 'Depósito registrado',
      description: `${deposit.scope} • ${deposit.method}`,
      amount: deposit.amount,
      account: deposit.ibAccount,
      currency: deposit.currency,
      type: 'deposit' as const,
    })),
    ...balances.map(balance => ({
      id: `balance-${balance.id ?? balance.ibAccount}`,
      date: balance.lastUpdate,
      title: 'Actualización de balance',
      description: `Net Liquidity: ${formatCurrency(balance.netLiquidity ?? balance.currentBalance ?? 0, balance.currency)}`,
      amount: balance.currentBalance ?? balance.amountBase ?? 0,
      account: balance.ibAccount,
      currency: balance.currency,
      type: 'balance' as const,
    })),
  ].sort((a, b) => {
    const dateA = a.date ? new Date(a.date).getTime() : 0;
    const dateB = b.date ? new Date(b.date).getTime() : 0;
    return dateB - dateA;
  });

  return (
    <div className="rounded-3xl border border-border/60 bg-card/70 p-4 shadow-inner">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Historial</h3>
          <p className="text-sm text-muted-foreground">Depósitos y actualizaciones recientes</p>
        </div>
      </div>

      <div className="mt-6 space-y-6">
        {events.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nada para mostrar todavía.</p>
        ) : (
          events.map(event => (
            <div key={event.id} className="flex gap-4">
              <div className="flex flex-col items-center">
                <span
                  className={`h-3 w-3 rounded-full ${
                    event.type === 'deposit' ? 'bg-emerald-400' : 'bg-sky-400'
                  }`}
                />
                <div className="mt-1 h-full w-px bg-border/60" />
              </div>
              <div className="flex-1 rounded-2xl border border-border/40 bg-background/20 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                      {event.account}
                    </p>
                    <p className="text-base font-semibold text-foreground">{event.title}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">{formatDate(event.date)}</p>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{event.description}</p>
                <p className="mt-2 text-lg font-semibold text-foreground">
                  {formatCurrency(event.amount ?? 0, event.currency)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
