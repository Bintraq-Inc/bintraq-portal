export type UserRole = 'super_admin' | 'cashier' | 'staff';

/** Permissions the UI uses to shape controls. The API remains authoritative. */
export type Permission = 'records.edit' | 'records.delete' | 'monitoring.view' | 'billing.manage';

export interface AuthUser {
  username: string;
  displayName: string;
  role: UserRole;
  permissions: Permission[];
}

export interface LoginCredentials {
  username: string;
  password: string;
}
