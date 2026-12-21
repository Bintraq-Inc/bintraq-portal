import type { ButtonHTMLAttributes, ReactElement, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  /** Shows a spinner and disables the button while an action is in flight. */
  loading?: boolean;
  icon?: ReactNode;
  size?: 'md' | 'sm';
}

/** Capsule button (guide §9.1): glossy primary, glass secondary, flat ghost. */
export function Button({
  variant = 'secondary',
  loading = false,
  icon,
  size = 'md',
  children,
  className = '',
  disabled,
  type = 'button',
  ...rest
}: ButtonProps): ReactElement {
  const classes = ['button', variant === 'primary' ? '' : variant, size === 'sm' ? 'small' : '', className]
    .filter(Boolean)
    .join(' ');
  return (
    <button type={type} disabled={disabled || loading} aria-busy={loading || undefined} className={classes} {...rest}>
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : icon}
      {children}
    </button>
  );
}
