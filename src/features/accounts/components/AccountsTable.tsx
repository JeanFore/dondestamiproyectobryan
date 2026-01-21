import { useState } from 'react';
import clsx from 'clsx';
import type { Account } from '@/features/accounts/services/accounts.api';
import { formatCurrency } from '@/features/portfolio/utils/formatting';

type Props = {
  accounts: Account[];
  loading?: boolean;
  error?: string | null;
  onUpdateBalance?: (account: Account, newBalance: number) => Promise<void> | void;
  updatingAccount?: string | null;
};

export function AccountsTable({ accounts, loading, error, onUpdateBalance, updatingAccount }: Props) {
  const [editing, setEditing] = useState<string | null>(null);
  const [draftValue, setDraftValue] = useState('');

  const startEditing = (account: Account) => {
    setEditing(account.ibAccount);
    setDraftValue(account.currentBalance.toString());
  };

  const cancelEditing = () => {
    setEditing(null);
    setDraftValue('');
  };

  const submit = async (account: Account) => {
    const parsed = Number(draftValue);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    await onUpdateBalance?.(account, parsed);
    cancelEditing();
  };

  return (
    <div className="rounded-3xl border border-border/60 bg-card/70 p-4 shadow-inner">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Cuentas registradas</h3>
          <p className="text-sm text-muted-foreground">Base: {accounts.length || 'sin datos'}</p>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 h-24 animate-pulse rounded-2xl bg-muted/20" />
      ) : error ? (
        <p className="mt-4 text-sm text-rose-400">{error}</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-widest text-muted-foreground">
                <th className="pb-2 font-medium">Cuenta</th>
                <th className="pb-2 font-medium">Alias</th>
                <th className="pb-2 font-medium text-right">Balance actual</th>
                <th className="pb-2 font-medium text-right">Balance inicial</th>
                <th className="pb-2 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {accounts.map(account => {
                const isEditing = editing === account.ibAccount;
                const isUpdating = updatingAccount === account.ibAccount;
                return (
                  <tr key={account.ibAccount} className="text-foreground/90">
                    <td className="py-3 font-semibold">{account.ibAccount}</td>
                    <td className="py-3">{account.alias}</td>
                    <td className="py-3 text-right">
                      {isEditing ? (
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={draftValue}
                          onChange={e => setDraftValue(e.target.value)}
                          className="w-32 rounded-lg border border-border/60 bg-background/40 px-2 py-1 text-right text-sm"
                        />
                      ) : (
                        formatCurrency(account.currentBalance, account.baseCurrency)
                      )}
                    </td>
                    <td className="py-3 text-right">
                      {formatCurrency(account.startingBalance, account.baseCurrency)}
                    </td>
                    <td className="py-3 text-right">
                      {onUpdateBalance ? (
                        <div className="flex items-center justify-end gap-2">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                onClick={() => submit(account)}
                                disabled={isUpdating}
                                className={clsx(
                                  'rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
                                  'border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 disabled:opacity-50',
                                )}
                              >
                                Guardar
                              </button>
                              <button
                                type="button"
                                onClick={cancelEditing}
                                className="rounded-full border border-border/60 px-3 py-1 text-xs text-muted-foreground hover:bg-muted"
                              >
                                Cancelar
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startEditing(account)}
                              className="rounded-full border border-border/60 px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/60 hover:text-primary"
                            >
                              Ajustar
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {accounts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-sm text-muted-foreground">
                    No hay cuentas registradas todavía.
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
