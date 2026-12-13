import { apiRequest, ApiError } from '@/services/apiClient';
import type { AuthUser, LoginCredentials, Permission, UserRole } from '@/types/Auth.types';

interface MeResponse {
  username: string;
  display_name?: string;
  role: UserRole;
  permissions: Permission[];
}

function fromMe(me: MeResponse): AuthUser {
  return {
    username: me.username,
    displayName: me.display_name || me.username,
    role: me.role,
    permissions: me.permissions,
  };
}

/** The API returns 403 (not 401) when logged out, so both mean "no session". */
export async function getCurrentUser(signal?: AbortSignal): Promise<AuthUser | null> {
  try {
    return fromMe(await apiRequest<MeResponse>('/auth/me/', { signal }));
  } catch (error) {
    if (error instanceof ApiError && (error.kind === 'unauthorized' || error.kind === 'forbidden')) return null;
    throw error;
  }
}

export async function login({ username, password }: LoginCredentials): Promise<AuthUser> {
  await apiRequest<void>('/auth/csrf/');
  await apiRequest<void>('/auth/login/', { method: 'POST', body: { username, password } });
  // Django rotates the CSRF cookie on login; apiRequest re-reads it per request.
  return fromMe(await apiRequest<MeResponse>('/auth/me/'));
}

export async function logout(): Promise<void> {
  await apiRequest<void>('/auth/logout/', { method: 'POST' });
}
