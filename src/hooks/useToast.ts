import { useContext } from 'react';

import { ToastContext } from '@/contexts/toastContext';
import type { ToastContextValue } from '@/contexts/toastContext';

export function useToast(): ToastContextValue {
  const value = useContext(ToastContext);
  if (!value) throw new Error('useToast must be used inside ToastProvider');
  return value;
}
