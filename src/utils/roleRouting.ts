import type { UserRole } from '@/types/Auth.types';

/** Single source of truth for where each role lands after sign-in or at the root route. */
export const getRoleHomePage = (role: UserRole): string => {
  switch (role) {
    case 'admin':
    case 'operator':
    case 'viewer':
      return '/admin/dashboard';
  }
};
