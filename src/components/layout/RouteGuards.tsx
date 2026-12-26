import type { ReactElement, ReactNode } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { TableSkeleton } from '@/components/common/LoadingSkeleton';
import { ErrorState, PermissionNotice } from '@/components/common/States';
import { useAuth } from '@/hooks/useAuth';
import type { Permission, UserRole } from '@/types/Auth.types';
import { getRoleArea, getRoleHomePage } from '@/utils/roleRouting';

/** Blocks unauthenticated users; ended sessions are explained on the sign-in page. */
export function RequireAuth(): ReactElement {
  const { status, sessionExpired, retry } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <div className="mx-auto max-w-3xl p-8" aria-busy="true">
        <p className="mb-4 text-sm text-ink-700" role="status">
          Checking your session…
        </p>
        <TableSkeleton rows={4} columns={3} />
      </div>
    );
  }
  if (status === 'error') {
    return (
      <div className="mx-auto max-w-xl p-8">
        <ErrorState
          title="Could not check your session"
          message="The server did not respond, so we cannot confirm you are signed in."
          onRetry={retry}
        />
      </div>
    );
  }
  if (status === 'unauthenticated') {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}`, expired: sessionExpired }}
      />
    );
  }
  return <Outlet />;
}

/** Shows an access notice when the signed-in role is not one of the allowed roles. */
export function RequireRole({ roles, children }: { roles: UserRole[]; children: ReactNode }): ReactElement {
  const { user } = useAuth();
  const navigate = useNavigate();
  if (!user || !roles.includes(getRoleArea(user.role))) {
    return (
      <PermissionNotice
        action={
          <Button onClick={() => navigate(user ? getRoleHomePage(user.role) : '/login')}>Back to my home page</Button>
        }
      />
    );
  }
  return <>{children}</>;
}

/** Shows an access notice instead of the page when the role lacks a permission. */
export function RequirePermission({
  permission,
  children,
}: {
  permission: Permission;
  children: ReactNode;
}): ReactElement {
  const { can, user } = useAuth();
  const navigate = useNavigate();
  if (!can(permission)) {
    return (
      <PermissionNotice
        action={
          <Button onClick={() => navigate(user ? getRoleHomePage(user.role) : '/login')}>Back to dashboard</Button>
        }
      />
    );
  }
  return <>{children}</>;
}
