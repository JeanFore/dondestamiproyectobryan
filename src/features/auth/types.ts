export type AuthUserStatus = 'active' | 'inactive' | string;

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  status: AuthUserStatus;
  active: boolean;
}

export interface AuthResponse {
  token: string;
  expires_at: string;
  user: AuthUser;
}

export interface LoginPayload {
  username: string;
  password: string;
  user_agent?: string;
}
