import { apiClient } from '@/core/api/client';
import { endpoints } from '@/core/api/endpoints';

import type { AuthResponse, AuthUser, LoginPayload } from '../types';

function resolveUserAgent(custom?: string): string | undefined {
  if (custom && custom.trim().length > 0) return custom;
  if (typeof navigator !== 'undefined') return navigator.userAgent;
  return 'web-client';
}

export async function loginRequest(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>(endpoints.auth.login(), {
    ...payload,
    user_agent: resolveUserAgent(payload.user_agent),
  });
  return data;
}

export async function loginWithGoogleRequest(token: string, user_agent?: string): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/google', {
    token,
    user_agent: resolveUserAgent(user_agent),
  });
  return data;
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  const { data } = await apiClient.get<AuthUser | { user: AuthUser }>(endpoints.auth.me());
  if (typeof data === 'object' && data !== null && 'user' in data) {
    return (data as { user: AuthUser }).user;
  }
  return data as AuthUser;
}

export async function logoutRequest(): Promise<void> {
  await apiClient.post(endpoints.auth.logout());
}
