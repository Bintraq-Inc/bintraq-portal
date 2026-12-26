import type { Permission, UserRole } from '@/types/Auth.types';

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super admin',
  cashier: 'Cashier',
  staff: 'Operator',
  viewer: 'Read-only',
};

/**
 * Super admin owns the system (users, audit, corrections, deletes, reports).
 * Cashier handles money (subscriptions, payments, billing exports).
 * Staff runs daily operations (pickups, applications, feedback, messages, sensors).
 * Viewer sees the operations pages without edit controls.
 * Merged with the permissions the API sends; the API stays authoritative.
 * messages.mark_read is left out on purpose: only the API can grant it.
 */
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  super_admin: ['records.edit', 'records.delete', 'monitoring.view', 'billing.manage'],
  cashier: ['billing.manage'],
  staff: ['records.edit', 'monitoring.view'],
  viewer: ['monitoring.view'],
};

/** Pages and URL space a role uses; viewers share the operators' pages. */
export function getRoleArea(role: UserRole): Exclude<UserRole, 'viewer'> {
  return role === 'viewer' ? 'staff' : role;
}

/** Maps role names the API may send (including legacy ones) to the roles the UI knows; unknown names are read-only. */
export function normalizeRole(raw: string): UserRole {
  const value = raw.toLowerCase().replace(/[\s-]+/g, '_');
  if (value === 'super_admin' || value === 'superadmin' || value === 'admin') return 'super_admin';
  if (value === 'cashier') return 'cashier';
  if (value === 'operator' || value === 'staff' || value === 'normal_staff') return 'staff';
  return 'viewer';
}

/** Single source of truth for where each role lands after sign-in or at the root route. */
export const getRoleHomePage = (role: UserRole): string => {
  switch (role) {
    case 'super_admin':
      return '/admin/dashboard';
    case 'cashier':
      return '/cashier/billing';
    case 'staff':
    case 'viewer':
    default:
      return '/staff/operations';
  }
};

/** Keeps role-specific pages inside their own URL space. */
export function getRoleScopedPath(role: UserRole, adminPath: string): string {
  if (role === 'super_admin') return adminPath;
  return adminPath.replace(/^\/admin(?=\/|$)/, `/${getRoleArea(role)}`);
}

/** Keeps return links inside the signed-in role's URL space after sign-in. */
export function getPostLoginPage(userRole: UserRole, requestedPath?: string): string {
  const role = getRoleArea(userRole);
  if (!requestedPath) return getRoleHomePage(role);
  if (role === 'super_admin') return requestedPath;

  const roleRoutes: Record<'cashier' | 'staff', Record<string, string>> = {
    cashier: {
      '/admin/billing': '/cashier/billing',
      '/admin/scheduled-waste': '/cashier/scheduled-waste',
      '/admin/subscriptions': '/cashier/subscriptions',
      '/admin/messages/subscriptions': '/cashier/messages/subscriptions',
      '/admin/settings': '/cashier/settings',
    },
    staff: {
      '/admin/operations': '/staff/operations',
      '/admin/scheduled-waste': '/staff/scheduled-waste',
      '/admin/missed-pickups': '/staff/missed-pickups',
      '/admin/applications': '/staff/applications',
      '/admin/feedback': '/staff/feedback',
      '/admin/messages/scheduled': '/staff/messages/scheduled',
      '/admin/messages/missed-pickups': '/staff/messages/missed-pickups',
      '/admin/messages/applications': '/staff/messages/applications',
      '/admin/dustbins': '/staff/dustbins',
      '/admin/dustbin-logs': '/staff/dustbin-logs',
      '/admin/settings': '/staff/settings',
    },
  };
  const routes = roleRoutes[role];
  const route = Object.keys(routes).find((path) => requestedPath === path || requestedPath.startsWith(`${path}?`));

  return route ? requestedPath.replace(route, routes[route]) : getRoleHomePage(role);
}
