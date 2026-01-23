import { useState } from 'react';
import type { Account } from '@/features/accounts/services/accounts.api';
import type { CreateDepositPayload } from '@/features/accounts/services/accounts.api';

type Props = {
  accounts: Account[];
  onSubmit: (payload: CreateDepositPayload) => Promise<void> | void;
  submitting?: boolean;
};

const createDefaultForm = () => {
  const now = new Date();
  const pad = (value: number) => value.toString().padStart(2, '0');
  const localIsoDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const localTime = `${pad(now.getHours())}:${pad(now.getMinutes())}`;

  return {
    ibAccount: '',
    scope: 'cash_transfer',
    currency: 'USD',
    amount: '',
    fxRateToBase: '1',
    amountBase: '',
    method: 'wire',
    status: 'posted',
    notes: '',
    postedDate: localIsoDate,
    postedTime: localTime,
  };
};

export function DepositForm({ accounts, onSubmit, submitting }: Props) {
  const [form, setForm] = useState(createDefaultForm);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (field: keyof ReturnType<typeof createDefaultForm>, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.ibAccount || !form.amount) {
      setError('Selecciona la cuenta y el monto.');
      return;
    }

    let postedTs: string | undefined;
    if (form.postedDate) {
      const time = form.postedTime && form.postedTime.length >= 4 ? form.postedTime : '00:00';
      postedTs = new Date(`${form.postedDate}T${time}`).toISOString();
    }

    const payload: CreateDepositPayload = {
      ibAccount: form.ibAccount,
      scope: form.scope,
      currency: form.currency,
      amount: Number(form.amount),
      fxRateToBase: form.fxRateToBase ? Number(form.fxRateToBase) : undefined,
      amountBase: form.amountBase ? Number(form.amountBase) : undefined,
      method: form.method,
      status: form.status,
      notes: form.notes || undefined,
      postedTs,
    };

    try {
      await onSubmit(payload);
      setForm(prev => ({ ...createDefaultForm(), ibAccount: prev.ibAccount }));
      setSuccess('Depósito registrado correctamente.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo crear el depósito';
      setError(message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-border/60 bg-card/70 p-4 shadow-inner">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Registrar depósito</h3>
          <p className="text-sm text-muted-foreground">Carga manual para reflejar top-ups.</p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Cuenta
          <select
            className="mt-1 w-full rounded-2xl border border-border/60 bg-background/40 px-3 py-2 text-sm"
            value={form.ibAccount}
            onChange={event => handleChange('ibAccount', event.target.value)}
          >
            <option value="">Seleccionar cuenta</option>
            {accounts.map(account => (
              <option key={account.ibAccount} value={account.ibAccount}>
                {account.alias} ({account.ibAccount})
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Monto
          <input
            type="number"
            min={0}
            step="0.01"
            className="mt-1 w-full rounded-2xl border border-border/60 bg-background/40 px-3 py-2 text-sm"
            value={form.amount}
            onChange={event => handleChange('amount', event.target.value)}
            placeholder="1500.00"
            required
          />
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Moneda
          <input
            type="text"
            className="mt-1 w-full rounded-2xl border border-border/60 bg-background/40 px-3 py-2 text-sm uppercase"
            value={form.currency}
            onChange={event => handleChange('currency', event.target.value.toUpperCase())}
          />
        </label>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          FX rate
          <input
            type="number"
            step="0.0001"
            className="mt-1 w-full rounded-2xl border border-border/60 bg-background/40 px-3 py-2 text-sm"
            value={form.fxRateToBase}
            onChange={event => handleChange('fxRateToBase', event.target.value)}
          />
        </label>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Monto en base
          <input
            type="number"
            step="0.01"
            className="mt-1 w-full rounded-2xl border border-border/60 bg-background/40 px-3 py-2 text-sm"
            value={form.amountBase}
            onChange={event => handleChange('amountBase', event.target.value)}
            placeholder="Opcional"
          />
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Scope
          <select
            className="mt-1 w-full rounded-2xl border border-border/60 bg-background/40 px-3 py-2 text-sm"
            value={form.scope}
            onChange={event => handleChange('scope', event.target.value)}
          >
            <option value="cash_transfer">Cash transfer</option>
            <option value="wire">Wire</option>
            <option value="manual_adjustment">Manual adjustment</option>
          </select>
        </label>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Método
          <select
            className="mt-1 w-full rounded-2xl border border-border/60 bg-background/40 px-3 py-2 text-sm"
            value={form.method}
            onChange={event => handleChange('method', event.target.value)}
          >
            <option value="wire">Wire</option>
            <option value="ach">ACH</option>
            <option value="cash">Cash</option>
          </select>
        </label>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Estado
          <select
            className="mt-1 w-full rounded-2xl border border-border/60 bg-background/40 px-3 py-2 text-sm"
            value={form.status}
            onChange={event => handleChange('status', event.target.value)}
          >
            <option value="posted">Publicado</option>
            <option value="pending">Pendiente</option>
            <option value="rejected">Rechazado</option>
          </select>
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Fecha
          <input
            type="date"
            className="mt-1 w-full rounded-2xl border border-border/60 bg-background/40 px-3 py-2 text-sm"
            value={form.postedDate}
            onChange={event => handleChange('postedDate', event.target.value)}
          />
        </label>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Hora
          <input
            type="time"
            step="60"
            className="mt-1 w-full rounded-2xl border border-border/60 bg-background/40 px-3 py-2 text-sm"
            value={form.postedTime}
            onChange={event => handleChange('postedTime', event.target.value)}
          />
        </label>
      </div>

      <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Notas
        <textarea
          rows={3}
          className="mt-1 w-full rounded-2xl border border-border/60 bg-background/40 px-3 py-2 text-sm"
          value={form.notes}
          onChange={event => handleChange('notes', event.target.value)}
          placeholder="Opcional"
        />
      </label>

      {error ? <p className="text-sm text-rose-400">{error}</p> : null}
      {success ? <p className="text-sm text-emerald-400">{success}</p> : null}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-2xl bg-primary/80 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary disabled:opacity-60"
      >
        {submitting ? 'Guardando...' : 'Registrar depósito'}
      </button>
    </form>
  );
}
