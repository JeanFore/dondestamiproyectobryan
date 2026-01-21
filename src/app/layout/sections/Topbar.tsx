import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { LogOut, PanelsLeftRight, UserRound } from 'lucide-react';

import { useUI } from '@/core/store/ui.slice';
import { useSession } from '@/core/store/session.slice';
import { useConnectors } from '@/features/connectors/hooks/useConnectors';
import { parseExpiration } from '@/features/auth/utils/expiration';
import { useAuth } from '@/core/store/auth.slice';

const BUTTON_BASE =
  'px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wide rounded-2xl transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/50';

export default function Topbar() {
  const navigate = useNavigate();
  const toggleSidebar = useUI((s) => s.toggleSidebar);
  const mode = useSession((s) => s.mode);
  const setMode = useSession((s) => s.setMode);
  const { data: connectors, loading, error } = useConnectors({ refreshInterval: 15000 });
  const authUser = useAuth((s) => s.user);
  const expiresAt = useAuth((s) => s.expiresAt);
  const logout = useAuth((s) => s.logout);

  const connectorsByMode = useMemo(() => {
    return connectors.reduce<Record<string, typeof connectors[number]>>((acc, connector) => {
      acc[connector.mode] = connector;
      return acc;
    }, {});
  }, [connectors]);

  const availableModes = useMemo(() => Object.keys(connectorsByMode) as Array<'PAPER' | 'REAL' | 'UNKNOWN'>, [connectorsByMode]);

  useEffect(() => {
    if (!connectors.length) {
      return;
    }
    if (connectorsByMode[mode]) {
      return;
    }
    const preferred = connectorsByMode.PAPER ?? connectorsByMode.REAL ?? connectors[0];
    if (preferred && preferred.mode !== mode) {
      const nextMode = preferred.mode === 'UNKNOWN' ? 'PAPER' : preferred.mode;
      if (nextMode !== mode) {
        setMode(nextMode);
      }
    }
  }, [connectors, connectorsByMode, mode, setMode]);

  const activeConnector = connectorsByMode[mode] ?? connectorsByMode.PAPER ?? connectorsByMode.REAL;
  const isReal = mode === 'REAL';

  const statusLabel = (() => {
    if (loading && !activeConnector) return 'Cargando conectores...';
    if (error) return `Error: ${error}`;
    if (!activeConnector) return 'Sin conectores configurados';
    if (activeConnector.isConnected) return 'Conectado';
    if (activeConnector.isRunning) return 'Reconectando...';
    return 'Detenido';
  })();

  const statusTone = (() => {
    if (error) return 'text-rose-300';
    if (!activeConnector) return 'text-slate-400';
    if (activeConnector.isConnected) return isReal ? 'text-rose-200' : 'text-sky-200';
    if (activeConnector.isRunning) return 'text-amber-200';
    return 'text-slate-400';
  })();

  const accountLabel = activeConnector?.account ?? 'Cuenta no disponible';
  const sessionLabel = useMemo(() => {
    const ts = parseExpiration(expiresAt);
    if (ts === null) return null;
    const diff = ts - Date.now();
    if (diff <= 0) return 'Expirada';
    const minutes = Math.round(diff / 60000);
    if (minutes > 180) {
      return new Date(ts).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }
    if (minutes > 60) {
      return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
    }
    return `${minutes}m restantes`;
  }, [expiresAt]);

  const handleModeChange = (newMode: 'PAPER' | 'REAL') => {
    if (newMode === mode) return;
    if (!connectorsByMode[newMode]) return;
    setMode(newMode);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex h-14 items-center justify-between gap-4 border-b border-white/5 bg-gradient-to-r from-slate-950/80 via-slate-900/70 to-slate-950/80 px-4 text-sm text-slate-100">
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="grid h-10 w-10 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
          title="Contraer/expandir"
          aria-label="Contraer o expandir sidebar"
        >
          <PanelsLeftRight className="h-5 w-5" />
        </button>

        <div className="hidden text-[11px] font-semibold uppercase tracking-[0.35em] text-slate-400/80 md:block">
          Operando
        </div>
      </div>

      <div className="flex flex-1 items-center justify-end gap-3">
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 p-1">
          <button
            type="button"
            onClick={() => handleModeChange('PAPER')}
            className={clsx(
              BUTTON_BASE,
              mode === 'PAPER'
                ? 'bg-gradient-to-r from-sky-500/80 to-sky-400/70 text-white shadow-[0_8px_20px_rgba(14,165,233,0.35)]'
                : 'bg-transparent text-slate-300 hover:bg-white/10'
            )}
            disabled={!connectorsByMode.PAPER}
          >
            Demo
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('REAL')}
            className={clsx(
              BUTTON_BASE,
              mode === 'REAL'
                ? 'bg-gradient-to-r from-rose-500/80 to-rose-400/70 text-white shadow-[0_8px_20px_rgba(244,63,94,0.35)]'
                : 'bg-transparent text-slate-300 hover:bg-white/10'
            )}
            disabled={!connectorsByMode.REAL}
          >
            Live
          </button>
        </div>

        <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.35em] text-slate-300 sm:flex">
          <span
            className={clsx(
              'h-2 w-2 rounded-full shadow-[0_0_12px_currentColor]',
              error
                ? 'bg-rose-400 text-rose-400'
                : activeConnector?.isRunning
                ? 'bg-amber-300 text-amber-300'
                : activeConnector?.isConnected
                ? isReal
                  ? 'bg-rose-300 text-rose-300'
                  : 'bg-sky-300 text-sky-300'
                : 'bg-slate-500 text-slate-500'
            )}
          />
          <span className={clsx('tracking-normal text-xs', statusTone)}>{statusLabel}</span>
        </div>

        {availableModes.length === 0 && (
          <span className="text-xs text-muted-foreground">Revisa el servicio backend.</span>
        )}

        <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2">
          <span className="text-[10px] uppercase tracking-[0.4em] text-slate-400">Cuenta</span>
          <span className="font-mono text-base text-white">{accountLabel}</span>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-sky-500/40 via-indigo-500/40 to-fuchsia-500/40 text-sm font-semibold text-white">
              <UserRound className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <div className="text-[10px] uppercase tracking-[0.35em] text-slate-400">Sesion</div>
              <div className="flex items-center gap-2 text-sm text-white">
                <span>{authUser?.username ?? 'Usuario'}</span>
                {sessionLabel && (
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-slate-300">
                    {sessionLabel}
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-xs font-semibold text-slate-100 transition hover:border-rose-400/50 hover:text-white hover:shadow-[0_8px_20px_rgba(244,63,94,0.25)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/40"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
}
