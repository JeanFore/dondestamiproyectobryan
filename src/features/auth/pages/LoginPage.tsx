import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Clock3,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';

import { useAuth } from '@/core/store/auth.slice';
import { isExpirationValid, parseExpiration } from '@/features/auth/utils/expiration';

type LocationState = {
  from?: { pathname?: string };
};

function formatExpiration(expiresAt: string | null): string | null {
  const ts = parseExpiration(expiresAt);
  if (ts === null) return null;
  return new Date(ts).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const login = useAuth((s) => s.login);
  const loginWithGoogle = useAuth((s) => s.loginWithGoogle);
  const status = useAuth((s) => s.status);
  const error = useAuth((s) => s.error);
  const token = useAuth((s) => s.token);
  const expiresAt = useAuth((s) => s.expiresAt);
  const initialized = useAuth((s) => s.initialized);
  const hydrate = useAuth((s) => s.hydrate);
  const user = useAuth((s) => s.user);

  const sessionValid = useMemo(() => !!token && isExpirationValid(expiresAt), [token, expiresAt]);

  const from = (location.state as LocationState | undefined)?.from?.pathname ?? '/dashboard';
  const busy = status === 'authenticating' || (!initialized && status === 'checking');
  const canSubmit = username.trim().length > 0 && password.length > 0 && !busy;
  const expiresLabel = formatExpiration(expiresAt);

  useEffect(() => {
    if (!initialized) {
      void hydrate();
    }
  }, [initialized, hydrate]);

  useEffect(() => {
    if (!initialized) return;
    if (sessionValid && status === 'authenticated') {
      navigate(from, { replace: true });
    }
  }, [initialized, sessionValid, status, navigate, from]);

  const handleSubmit = async (evt: FormEvent) => {
    evt.preventDefault();
    if (!canSubmit) return;
    const ok = await login(username.trim(), password);
    if (ok) {
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-50">
      <div className="absolute inset-0 -z-20 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950" />
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-32 top-16 h-80 w-80 rounded-full bg-sky-500/20 blur-[120px]" />
        <div className="absolute right-[-6rem] top-20 h-96 w-96 rounded-full bg-fuchsia-500/15 blur-[130px]" />
        <div className="absolute bottom-[-5rem] left-24 h-72 w-72 rounded-full bg-indigo-500/20 blur-[140px]" />
      </div>

      <div className="relative mx-auto flex max-w-6xl flex-col gap-10 px-6 py-12 lg:py-16">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.35em] text-slate-300 transition hover:border-white/20 hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al landing
          </Link>
          {sessionValid && user && (
            <div className="hidden items-center gap-3 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-xs text-emerald-100 sm:flex">
              <BadgeCheck className="h-4 w-4" />
              Sesion activa para {user.username}
            </div>
          )}
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-br from-slate-900/80 via-slate-900/60 to-slate-950/90 p-8 shadow-2xl shadow-black/40">
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_20%_20%,rgba(56,189,248,0.08),transparent_35%),radial-gradient(circle_at_80%_0%,rgba(236,72,153,0.06),transparent_35%)]" />
            <div className="relative flex flex-col gap-6">
              <div className="inline-flex items-center gap-3 self-start rounded-full border border-white/10 bg-white/5 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.35em] text-sky-100">
                <Sparkles className="h-4 w-4 text-sky-200" />
                Acceso seguro
              </div>
              <div className="space-y-2">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-400">IBKR Quant Suite</p>
                <h1 className="text-4xl font-semibold leading-tight text-white sm:text-5xl">
                  Vuelve al panel con un login cuidado y persistente
                </h1>
                <p className="text-base text-slate-300">
                  Guardamos tu token en local, validamos la vigencia y consultamos <code className="rounded-md bg-white/5 px-2 py-0.5 text-[12px]">/auth/me</code> antes de entrar.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-inner shadow-black/30">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">
                    <ShieldCheck className="h-4 w-4 text-sky-200" />
                    Persistencia
                  </div>
                  <p className="mt-2 text-sm text-slate-200">
                    Sesion guardada en localStorage con vencimiento y refresco via API.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-inner shadow-black/30">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">
                    <Clock3 className="h-4 w-4 text-amber-200" />
                    Expiracion
                  </div>
                  <p className="mt-2 text-sm text-slate-200">
                    Si el token vence, te sacamos del tablero y pedimos un nuevo login.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-slate-300">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1">
                  <BadgeCheck className="h-4 w-4 text-emerald-300" />
                  Logout disponible en API
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1">
                  <ShieldCheck className="h-4 w-4 text-sky-200" />
                  Bearer en cada request
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1">
                  <Sparkles className="h-4 w-4 text-fuchsia-200" />
                  Estilo dark como el landing
                </span>
              </div>
            </div>
          </div>

          <div className="relative rounded-[32px] border border-white/10 bg-slate-950/70 p-8 shadow-2xl shadow-black/50 backdrop-blur-sm">
            <div className="absolute inset-0 pointer-events-none rounded-[32px] border border-white/5 bg-gradient-to-b from-white/5 via-slate-900/40 to-slate-950/80" />
            <div className="relative space-y-6">
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Ingreso controlado</p>
                <h2 className="text-3xl font-semibold text-white">Iniciar sesion</h2>
                <p className="text-sm text-slate-300">
                  Usa tu usuario y contrasena de la API. Validamos la sesion contra <code className="rounded-md bg-white/5 px-2 py-0.5 text-[12px]">/auth/login</code>.
                </p>
              </div>

              {error && (
                <div className="flex items-center gap-3 rounded-2xl border border-rose-400/40 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
                  <Lock className="h-4 w-4" />
                  <span>{error}</span>
                </div>
              )}

              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400" htmlFor="username">
                    Usuario
                  </label>
                  <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 focus-within:border-sky-400/70 focus-within:ring-2 focus-within:ring-sky-400/20">
                    <User className="h-4 w-4 text-slate-400" />
                    <input
                      id="username"
                      name="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
                      placeholder="Tu usuario"
                      autoComplete="username"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                    <label htmlFor="password">Contrasena</label>
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="flex items-center gap-1 rounded-full bg-white/5 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-300 transition hover:bg-white/10"
                    >
                      {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {showPassword ? 'Ocultar' : 'Ver'}
                    </button>
                  </div>
                  <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 focus-within:border-sky-400/70 focus-within:ring-2 focus-within:ring-sky-400/20">
                    <Lock className="h-4 w-4 text-slate-400" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
                      placeholder="Tu contrasena"
                      autoComplete="current-password"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-sky-200" />
                    Sesion encriptada
                  </span>
                  <Link to="/" className="text-sky-200 transition hover:text-sky-100">
                    Necesitas ayuda?
                  </Link>
                </div>

                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-sky-500 via-indigo-500 to-fuchsia-500 px-4 py-3 text-sm font-semibold text-white shadow-[0_12px_40px_rgba(14,165,233,0.35)] transition hover:shadow-[0_14px_45px_rgba(236,72,153,0.35)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <div className="absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100">
                    <div className="absolute inset-0 bg-gradient-to-r from-white/10 via-white/5 to-white/10" />
                  </div>
                  {busy ? (
                    <span className="flex items-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Validando credenciales...
                    </span>
                  ) : (
                    <>
                      <LogIn className="h-4 w-4" />
                      Iniciar sesion
                    </>
                  )}
                </button>
              </form>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-white/10"></div>
                <span className="flex-shrink-0 mx-4 text-xs text-slate-500 uppercase tracking-widest">O continua con</span>
                <div className="flex-grow border-t border-white/10"></div>
              </div>

              <div className="relative flex justify-center">
                {/* Custom Fake Button */}
                <div className="absolute inset-0 z-0 flex w-full items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10 hover:border-white/20">
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    />
                  </svg>
                  <span>Continuar con Google</span>
                </div>

                {/* Invisible Actual Button Overlay */}
                <div className="z-10 w-full opacity-0">
                  <GoogleLogin
                    onSuccess={async (credentialResponse) => {
                      if (credentialResponse.credential) {
                        const ok = await loginWithGoogle(credentialResponse.credential);
                        if (ok) {
                          navigate(from, { replace: true });
                        }
                      }
                    }}
                    onError={() => {
                      console.error('Login Failed');
                    }}
                    theme="filled_black"
                    shape="pill"
                    width="100%"
                  />
                </div>
              </div>

              <div className="mt-4 space-y-2 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                  <Clock3 className="h-4 w-4 text-amber-200" />
                  Estado de sesion
                </div>
                {sessionValid && expiresLabel ? (
                  <p>
                    Sesion activa hasta <span className="text-white">{expiresLabel}</span>. Si cierras con logout de API la limpiamos localmente.
                  </p>
                ) : (
                  <p>No hay token activo. Inicia sesion para continuar.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
