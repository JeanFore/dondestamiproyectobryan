import { create } from 'zustand';

import { apiClient } from '@/core/api/client';
import { fetchCurrentUser, loginRequest, loginWithGoogleRequest, logoutRequest } from '@/features/auth/services/auth.api';
import type { AuthUser } from '@/features/auth/types';
import { parseExpiration } from '@/features/auth/utils/expiration';

type AuthStatus = 'idle' | 'checking' | 'authenticating' | 'authenticated' | 'error';

type AuthState = {
  user: AuthUser | null;
  token: string | null;
  expiresAt: string | null;
  status: AuthStatus;
  error: string | null;
  initialized: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  loginWithGoogle: (token: string) => Promise<boolean>;
  logout: (opts?: { callApi?: boolean }) => Promise<void>;
  hydrate: () => Promise<void>;
  refreshSession: () => Promise<void>;
};

type PersistedSession = {
  token: string;
  expiresAt: string;
  user: AuthUser;
};

const STORAGE_KEY = 'ibkr-auth-session';

function now(): number {
  return Date.now();
}

function isExpired(expiresAt: string | null | undefined): boolean {
  const ts = parseExpiration(expiresAt);
  if (ts === null) return true;
  return ts <= now();
}

function setAuthHeader(token: string | null) {
  if (token) {
    apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common.Authorization;
  }
}

function saveSession(session: PersistedSession) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // storage deshabilitado (p. ej. modo privado)
  }
}

function loadSession(): PersistedSession | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedSession;
  } catch {
    // si falla la lectura o parseo, limpiamos y devolvemos null
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    return null;
  }
}

function clearStoredSession() {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

function getMessage(err: unknown): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === 'string') return err;
  const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
  if (typeof detail === 'string') return detail;
  return 'No se pudo procesar la solicitud';
}

let interceptorsReady = false;
function configureInterceptors(getState: () => AuthState, logout: AuthState['logout']) {
  if (interceptorsReady) return;
  apiClient.interceptors.request.use((config) => {
    const { token, expiresAt } = getState();
    if (expiresAt && isExpired(expiresAt)) {
      void logout({ callApi: false });
      return Promise.reject(new Error('Sesion expirada, inicia nuevamente.'));
    }
    if (token) {
      const headers = config.headers ?? {};
      (headers as Record<string, string>).Authorization = `Bearer ${token}`;
      config.headers = headers;
    }
    return config;
  });
  apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
      if (error?.response?.status === 401) {
        await logout({ callApi: false });
      }
      return Promise.reject(error);
    }
  );
  interceptorsReady = true;
}

export const useAuth = create<AuthState>((set, get) => {
  const logout: AuthState['logout'] = async ({ callApi = true } = {}) => {
    const token = get().token;
    if (callApi && token) {
      try {
        await logoutRequest();
      } catch {
        // ignorar errores de red o expiracion
      }
    }
    clearStoredSession();
    setAuthHeader(null);
    set({
      user: null,
      token: null,
      expiresAt: null,
      status: 'idle',
      error: null,
      initialized: true,
    });
  };

  configureInterceptors(get, logout);

  const hydrate = async () => {
    set({ status: 'checking', initialized: false });
    const stored = loadSession();
    if (!stored) {
      set({ status: 'idle', initialized: true });
      return;
    }
    if (isExpired(stored.expiresAt)) {
      await logout({ callApi: false });
      return;
    }

    setAuthHeader(stored.token);
    set({
      token: stored.token,
      user: stored.user,
      expiresAt: stored.expiresAt,
      status: 'checking',
      error: null,
    });

    try {
      const profile = await fetchCurrentUser();
      saveSession({ token: stored.token, expiresAt: stored.expiresAt, user: profile });
      set({
        user: profile,
        status: 'authenticated',
        initialized: true,
      });
    } catch (error) {
      await logout({ callApi: false });
      set({
        status: 'idle',
        initialized: true,
        error: getMessage(error),
      });
    }
  };

  const login: AuthState['login'] = async (username, password) => {
    set({ status: 'authenticating', error: null });
    try {
      const response = await loginRequest({ username, password });
      const expiresAt = response.expires_at;
      setAuthHeader(response.token);
      saveSession({ token: response.token, expiresAt, user: response.user });
      set({
        token: response.token,
        user: response.user,
        expiresAt,
        status: 'authenticated',
        initialized: true,
      });
      return true;
    } catch (error) {
      set({ error: getMessage(error), status: 'error', initialized: true });
      return false;
    }
  };

  const loginWithGoogle: AuthState['loginWithGoogle'] = async (token) => {
    set({ status: 'authenticating', error: null });
    try {
      const response = await loginWithGoogleRequest(token);
      const expiresAt = response.expires_at;
      setAuthHeader(response.token);
      saveSession({ token: response.token, expiresAt, user: response.user });
      set({
        token: response.token,
        user: response.user,
        expiresAt,
        status: 'authenticated',
        initialized: true,
      });
      return true;
    } catch (error) {
      set({ error: getMessage(error), status: 'error', initialized: true });
      return false;
    }
  };

  const refreshSession: AuthState['refreshSession'] = async () => {
    const { token, expiresAt } = get();
    if (!token || !expiresAt || isExpired(expiresAt)) {
      await logout({ callApi: false });
      return;
    }
    try {
      const profile = await fetchCurrentUser();
      saveSession({ token, expiresAt, user: profile });
      set({ user: profile, status: 'authenticated', error: null, initialized: true });
    } catch (error) {
      set({ error: getMessage(error) });
    }
  };

  return {
    user: null,
    token: null,
    expiresAt: null,
    status: 'checking',
    error: null,
    initialized: false,
    login,
    loginWithGoogle,
    logout,
    hydrate,
    refreshSession,
  };
});
