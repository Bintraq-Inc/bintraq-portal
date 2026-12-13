import { useState } from 'react';
import type { ReactElement } from 'react';
import { X } from 'lucide-react';

import { Button } from '@/components/common/Button';
import { SelectField, TextField } from '@/components/common/Field';

export interface FilterField {
  key: string;
  label: string;
  type: 'text' | 'select' | 'date';
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
}

export interface FilterToolbarProps {
  fields: FilterField[];
  values: Record<string, string>;
  onApply: (values: Record<string, string>) => void;
  onClear: () => void;
}

/**
 * Applies on submit. The parent remounts it (via key) when URL filters change,
 * so the draft always starts from the applied values.
 */
export function FilterToolbar({ fields, values, onApply, onClear }: FilterToolbarProps): ReactElement {
  const [draft, setDraft] = useState<Record<string, string>>(values);
  const hasActive = Object.keys(values).length > 0;

  return (
    <form
      role="search"
      aria-label="Filter records"
      onSubmit={(e) => {
        e.preventDefault();
        onApply(draft);
      }}
      className="rounded-[10px] border border-line-200 bg-surface p-4"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {fields.map((field) =>
          field.type === 'select' ? (
            <SelectField
              key={field.key}
              label={field.label}
              value={draft[field.key] ?? ''}
              placeholder="All"
              options={field.options ?? []}
              onChange={(e) => setDraft((d) => ({ ...d, [field.key]: e.target.value }))}
            />
          ) : (
            <TextField
              key={field.key}
              label={field.label}
              type={field.type === 'date' ? 'date' : 'search'}
              placeholder={field.placeholder}
              value={draft[field.key] ?? ''}
              onChange={(e) => setDraft((d) => ({ ...d, [field.key]: e.target.value }))}
            />
          ),
        )}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="submit" variant="primary">
          Apply filters
        </Button>
        <Button onClick={onClear} disabled={!hasActive && Object.values(draft).every((v) => !v)}>
          Clear filters
        </Button>
      </div>
    </form>
  );
}

export function ActiveFilterChips({
  fields,
  values,
  onRemove,
}: {
  fields: FilterField[];
  values: Record<string, string>;
  onRemove: (key: string) => void;
}): ReactElement | null {
  const active = fields.filter((f) => values[f.key]);
  if (active.length === 0) return null;
  return (
    <ul aria-label="Active filters" className="flex flex-wrap gap-2">
      {active.map((field) => {
        const raw = values[field.key];
        const shown = field.options?.find((o) => o.value === raw)?.label ?? raw;
        return (
          <li
            key={field.key}
            className="inline-flex items-center gap-1 rounded-full bg-brand-050 py-0.5 pl-3 pr-1 text-[13px] text-brand-700"
          >
            <span>
              {field.label}: <strong className="font-semibold">{shown}</strong>
            </span>
            <button
              type="button"
              aria-label={`Remove filter ${field.label}: ${shown}`}
              onClick={() => onRemove(field.key)}
              className="inline-flex size-8 items-center justify-center rounded-full hover:bg-brand-600/10"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
