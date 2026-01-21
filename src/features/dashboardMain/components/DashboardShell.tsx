import React, { PropsWithChildren } from 'react';

type ShellProps = PropsWithChildren<{
  accountLabel?: string;
  env?: 'demo' | 'live';
  netError?: string | null;
}>;

export const DashboardShell: React.FC<ShellProps> = ({
  children, accountLabel = 'Cuenta no disponible', env = 'demo', netError = null,
}) => (
  <section className="ibkr-dashboard">
    <header className="dash-header">
      <strong className="text-sm">IBKR Quant</strong>

      <span className="pill" title="Entorno">
        <span className="pill dot" style={{ color: env === 'live' ? 'oklch(0.6 0.1 150)' : 'oklch(0.7 0 265)' }} />
        {env === 'live' ? 'Live' : 'Demo'}
      </span>

      {netError ? (
        <span className="pill warn" title="Estado de red">Error: {netError}</span>
      ) : (
        <span className="pill success" title="Estado de red"><span className="pill dot" />Conectado</span>
      )}

      <span className="ml-auto text-xs opacity-80">Cuenta: {accountLabel}</span>
    </header>

    <div className="dash-body">
      <aside className="dash-aside">
        <nav className="grid gap-1 text-sm">
          <a className="px-2 py-1 rounded-md hover:bg-[var(--dash-muted)]">Dashboard</a>
          <a className="px-2 py-1 rounded-md hover:bg-[var(--dash-muted)]">Analytics</a>
          <a className="px-2 py-1 rounded-md hover:bg-[var(--dash-muted)]">Banking</a>
          <a className="px-2 py-1 rounded-md hover:bg-[var(--dash-muted)]">User</a>
        </nav>
      </aside>

      <main className="dash-main">{children}</main>
    </div>
  </section>
);
