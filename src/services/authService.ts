import { apiRequest, ApiError, refreshCsrfToken } from '@/services/apiClient';
import type { AuthUser, LoginCredentials, Permission } from '@/types/Auth.types';
import { normalizeRole, ROLE_PERMISSIONS } from '@/utils/roleRouting';

interface MeResponse {
  username: string;
  display_name?: string;
  role: string;
  permissions?: Permission[];
}

function fromMe(me: MeResponse): AuthUser {
  const role = normalizeRole(me.role);
  return {
    username: me.username,
    displayName: me.display_name || me.username,
    role,
    permissions: [...new Set([...ROLE_PERMISSIONS[role], ...(me.permissions ?? [])])],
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
  await refreshCsrfToken();
  await apiRequest<void>('/auth/login/', { method: 'POST', body: { username, password } });
  // Login replaces the CSRF token; the old one is rejected from here on.
  await refreshCsrfToken();
  return fromMe(await apiRequest<MeResponse>('/auth/me/'));
}

export async function logout(): Promise<void> {
  await apiRequest<void>('/auth/logout/', { method: 'POST' });
}
