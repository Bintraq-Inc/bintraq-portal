import { useId } from 'react';
import type { InputHTMLAttributes, ReactElement, ReactNode, SelectHTMLAttributes } from 'react';

interface FieldShellProps {
  label: string;
  error?: string;
  hint?: string;
}

function FieldMessages({ id, hint, error }: { id: string; hint?: string; error?: string }): ReactNode {
  return (
    <>
      {hint && !error && (
        <p id={`${id}-hint`} className="dash-field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="dash-field-error">
          {error}
        </p>
      )}
    </>
  );
}

function describedBy(id: string, hint?: string, error?: string): string | undefined {
  return [error ? `${id}-error` : null, hint && !error ? `${id}-hint` : null].filter(Boolean).join(' ') || undefined;
}

export interface TextFieldProps extends FieldShellProps, InputHTMLAttributes<HTMLInputElement> {}

/** Labeled text-like input with inline error text wired for assistive tech (guide §9.2). */
export function TextField({ label, error, hint, id, className = '', ...rest }: TextFieldProps): ReactElement {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className={className}>
      <label htmlFor={inputId}>{label}</label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(inputId, hint, error)}
        {...rest}
      />
      <FieldMessages id={inputId} hint={hint} error={error} />
    </div>
  );
}

export interface SelectFieldProps extends FieldShellProps, SelectHTMLAttributes<HTMLSelectElement> {
  options: Array<{ value: string; label: string }>;
  placeholder?: string;
}

export function SelectField({
  label,
  error,
  hint,
  id,
  options,
  placeholder,
  className = '',
  ...rest
}: SelectFieldProps): ReactElement {
  const autoId = useId();
  const selectId = id ?? autoId;
  return (
    <div className={className}>
      <label htmlFor={selectId}>{label}</label>
      <select
        id={selectId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(selectId, hint, error)}
        {...rest}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <FieldMessages id={selectId} hint={hint} error={error} />
    </div>
  );
}
