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

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-brand-700 text-white hover:bg-brand-600 border-transparent',
  secondary: 'bg-surface text-ink-950 border-line-200 hover:bg-canvas',
  danger: 'bg-danger text-white hover:bg-[#8f1c13] border-transparent',
  ghost: 'bg-transparent text-brand-700 border-transparent hover:bg-brand-050',
};

/** Shared button with 40px minimum target and a pending state. */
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
  const sizing = size === 'md' ? 'min-h-10 px-4' : 'min-h-10 px-3 md:min-h-9';
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${sizing} ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : icon}
      {children}
    </button>
  );
}
