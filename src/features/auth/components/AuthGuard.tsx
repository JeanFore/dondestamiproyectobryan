import { useEffect, useMemo, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuth } from '@/core/store/auth.slice';
import { isExpirationValid } from '@/features/auth/utils/expiration';

function isSessionValid(token: string | null, expiresAt: string | null): boolean {
  if (!token) return false;
  return isExpirationValid(expiresAt);
}

function AuthSplash() {
  return (
    <div className="grid min-h-screen place-items-center bg-slate-950 text-slate-100">
      <div className="relative flex flex-col items-center gap-3 rounded-3xl border border-white/10 bg-white/5 px-8 py-7 shadow-[0_12px_45px_rgba(2,6,23,0.55)]">
        <div className="absolute inset-0 -z-10 rounded-3xl bg-gradient-to-br from-sky-500/15 via-indigo-500/10 to-fuchsia-500/10 blur-2xl" />
        <div className="h-11 w-11 animate-spin rounded-full border-2 border-white/20 border-t-sky-400" />
        <p className="text-sm text-slate-300">Sincronizando sesion segura...</p>
      </div>
    </div>
  );
}

export default function AuthGuard() {
  const location = useLocation();
  const token = useAuth((s) => s.token);
  const expiresAt = useAuth((s) => s.expiresAt);
  const status = useAuth((s) => s.status);
  const initialized = useAuth((s) => s.initialized);
  const hydrate = useAuth((s) => s.hydrate);
  const logout = useAuth((s) => s.logout);
  const [hydrating, setHydrating] = useState(false);

  useEffect(() => {
    if (!initialized) {
      setHydrating(true);
      void hydrate().finally(() => setHydrating(false));
    }
  }, [initialized, hydrate]);

  const hasSession = useMemo(() => isSessionValid(token, expiresAt), [token, expiresAt]);
  const ready = initialized && !hydrating && status !== 'checking';

  useEffect(() => {
    if (!ready) return;
    if (!hasSession && token) {
      void logout({ callApi: false });
    }
  }, [ready, hasSession, token, logout]);

  if (!ready) {
    return <AuthSplash />;
  }

  if (!hasSession || status !== 'authenticated') {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
