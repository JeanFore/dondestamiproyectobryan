const FALLBACK_API_URL = 'http://localhost:8000';
const FALLBACK_WS_URL = 'ws://localhost:8000/ws';

function readEnv(name: string): string | undefined {
  const raw = import.meta.env[name as keyof ImportMetaEnv];
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function resolveApiBaseUrl(): string {
  return readEnv('VITE_API_URL')
    ?? readEnv('VITE_API_BASE_URL')
    ?? FALLBACK_API_URL;
}

function resolveWsUrl(): string {
  return readEnv('VITE_WS_URL') ?? FALLBACK_WS_URL;
}

const apiBaseUrl = resolveApiBaseUrl();

export const env = {
  apiBaseUrl,
  apiUrl: apiBaseUrl,
  wsUrl: resolveWsUrl(),
};

export type AccountMode = 'PAPER' | 'REAL';
