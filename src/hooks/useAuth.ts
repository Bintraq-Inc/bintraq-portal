import { useContext } from 'react';

import { AuthContext } from '@/contexts/authContext';
import type { AuthContextValue } from '@/contexts/authContext';

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
