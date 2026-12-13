import { createContext } from 'react';

import type { AuthUser, LoginCredentials, Permission } from '@/types/Auth.types';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'error';

export interface AuthContextValue {
  status: AuthStatus;
  user: AuthUser | null;
  /** True when a signed-in session ended because the API returned 401. */
  sessionExpired: boolean;
  signIn: (credentials: LoginCredentials) => Promise<AuthUser>;
  signOut: () => Promise<void>;
  retry: () => void;
  can: (permission: Permission) => boolean;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
