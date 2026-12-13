export type UserRole = 'admin' | 'operator' | 'viewer';

/** Permissions the UI uses to shape controls. The API remains authoritative. */
export type Permission = 'records.edit' | 'records.delete' | 'monitoring.view';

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
