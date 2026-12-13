import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';

import { AuthContext } from '@/contexts/authContext';
import type { AuthContextValue, AuthStatus } from '@/contexts/authContext';
import { setUnauthorizedHandler } from '@/services/apiClient';
import * as authService from '@/services/authService';
import type { AuthUser, LoginCredentials, Permission } from '@/types/Auth.types';

interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
  sessionExpired: boolean;
}

/**
 * Provides the current staff session. Permissions only shape the UI;
 * the API must enforce authorization.
 */
export function AuthProvider({ children }: { children: ReactNode }): ReactElement {
  const [state, setState] = useState<AuthState>({ status: 'loading', user: null, sessionExpired: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    authService
      .getCurrentUser(controller.signal)
      .then((user) => setState({ status: user ? 'authenticated' : 'unauthenticated', user, sessionExpired: false }))
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'error', user: null, sessionExpired: false });
      });
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    setUnauthorizedHandler(() => setState({ status: 'unauthenticated', user: null, sessionExpired: true }));
    return () => setUnauthorizedHandler(null);
  }, []);

  const signIn = useCallback(async (credentials: LoginCredentials) => {
    const user = await authService.login(credentials);
    setState({ status: 'authenticated', user, sessionExpired: false });
    return user;
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setState({ status: 'unauthenticated', user: null, sessionExpired: false });
    }
  }, []);

  const retry = useCallback(() => {
    setState({ status: 'loading', user: null, sessionExpired: false });
    setAttempt((n) => n + 1);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      signIn,
      signOut,
      retry,
      can: (permission: Permission) => state.user?.permissions.includes(permission) ?? false,
    }),
    [state, signIn, signOut, retry],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
