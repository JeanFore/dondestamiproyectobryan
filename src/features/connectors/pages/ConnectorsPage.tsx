import { RefreshCcw } from 'lucide-react';

import { useConnectors } from '@/features/connectors/hooks/useConnectors';

function StatusPill({ label, intent }: { label: string; intent: 'success' | 'warning' | 'error' }) {
  const classes: Record<typeof intent, string> = {
    success: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    warning: 'bg-amber-100 text-amber-800 border-amber-200',
    error: 'bg-rose-100 text-rose-800 border-rose-200',
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${classes[intent]}`}>
      {label}
    </span>
  );
}

function ModeBadge({ mode }: { mode: string }) {
  const normalized = mode.toUpperCase();
  const isReal = normalized === 'REAL';
  const tone = isReal
    ? 'bg-rose-100 text-rose-700 border-rose-200'
    : normalized === 'PAPER'
      ? 'bg-sky-100 text-sky-700 border-sky-200'
      : 'bg-slate-100 text-slate-600 border-slate-200';
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${tone}`}>
      {normalized === 'UNKNOWN' ? 'UNKNOWN' : normalized}
    </span>
  );
}

export default function ConnectorsPage() {
  const { data, error, loading, reload } = useConnectors({ refreshInterval: 15000 });

  return (
    <div className="flex h-full flex-col gap-6 p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Conectores IBKR</h1>
          <p className="text-sm text-muted-foreground">
            Estado en vivo de los conectores paper y real expuestos por el backend.
          </p>
        </div>
        <button
          className="inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
          onClick={() => reload()}
          disabled={loading}
        >
          <RefreshCcw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Recargar
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border bg-card text-card-foreground">
        <table className="min-w-full divide-y divide-border text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Nombre</th>
              <th className="px-4 py-3 text-left">Modo</th>
              <th className="px-4 py-3 text-left">Cuenta</th>
              <th className="px-4 py-3 text-left">Estado</th>
              <th className="px-4 py-3 text-left">Reintentos</th>
              <th className="px-4 py-3 text-left">Keepalive</th>
              <th className="px-4 py-3 text-left">Ult. conexión</th>
              <th className="px-4 py-3 text-left">Broker</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {/* {loading && data.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center text-muted-foreground">
                  Cargando conectores...
                </td>
              </tr>
            )}

            {!loading && data.length === 0 && !error && (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center text-muted-foreground">
                  No hay conectores configurados.
                </td>
              </tr>
            )}

            {data.map((connector) => {
              const { isConnected, isRunning, lastConnectedAt, lastError } = connector;
              const statusPill = isConnected
                ? <StatusPill label="Conectado" intent="success" />
                : isRunning
                  ? <StatusPill label="Reconectando" intent="warning" />
                  : <StatusPill label="Detenido" intent="error" />;

              return (
                <tr key={connector.name} className="hover:bg-muted/50">
                  <td className="px-4 py-3 font-medium">{connector.name}</td>
                  <td className="px-4 py-3">
                    <ModeBadge mode={connector.mode} />
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-muted-foreground">
                    {connector.account ?? 'N/D'}
                  </td>
                  <td className="px-4 py-3 space-y-1">
                    {statusPill}
                    {lastError && (
                      <div className="text-xs text-muted-foreground">
                        {lastError}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {connector.reconnect ? 'Habilitado' : 'Deshabilitado'}
                  </td>
                  <td className="px-4 py-3">
                    {connector.keepaliveInterval}s
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {lastConnectedAt ? lastConnectedAt.toLocaleString() : 'N/D'}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {connector.brokerType}
                  </td>
                </tr>
              );
            })} */}
          </tbody>
        </table>
      </div>
    </div>
  );
}
