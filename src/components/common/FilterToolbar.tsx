import { useId, useState } from 'react';
import type { ReactElement } from 'react';
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';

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
 * Guide §9.5: one rounded glass bar of capsule fields. Applies on submit.
 * The parent remounts it (via key) when URL filters change, so the draft
 * always starts from the applied values. On phones (≤620px) the fields sit
 * behind a "Filters" toggle so the records are visible first.
 */
export function FilterToolbar({ fields, values, onApply, onClear }: FilterToolbarProps): ReactElement {
  const [draft, setDraft] = useState<Record<string, string>>(values);
  const hasActive = Object.keys(values).length > 0;
  const activeCount = fields.filter((f) => values[f.key]).length;
  const [open, setOpen] = useState(false);
  const gridId = useId();

  return (
    <form
      role="search"
      aria-label="Filter records"
      onSubmit={(e) => {
        e.preventDefault();
        onApply(draft);
      }}
      className="dash-filters"
    >
      <button
        type="button"
        className="dash-filters-toggle"
        aria-expanded={open}
        aria-controls={gridId}
        onClick={() => setOpen((o) => !o)}
      >
        <SlidersHorizontal size={17} aria-hidden="true" />
        Filters
        {activeCount > 0 && (
          <span className="dash-count-pill" aria-label={`${activeCount} active`}>
            {activeCount}
          </span>
        )}
        <ChevronDown size={17} aria-hidden="true" />
      </button>
      <div className="dash-filters-grid" id={gridId} data-collapsed={open ? undefined : ''}>
        {fields.map((field) =>
          field.type === 'select' ? (
            <SelectField
              key={field.key}
              label={field.label}
              value={draft[field.key] ?? ''}
              placeholder={`${field.label}: all`}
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
        <div className="dash-filters-actions">
          <Button type="submit" variant="primary" icon={<Search className="size-4" aria-hidden="true" />}>
            Apply filters
          </Button>
          <Button onClick={onClear} disabled={!hasActive && Object.values(draft).every((v) => !v)}>
            Clear
          </Button>
        </div>
      </div>
    </form>
  );
}

/** Applied filters as chips in one glass capsule (guide §9.4). */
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
    <ul aria-label="Active filters" className="dash-chips">
      {active.map((field) => {
        const raw = values[field.key];
        const shown = field.options?.find((o) => o.value === raw)?.label ?? raw;
        return (
          <li key={field.key}>
            <span>
              {field.label}: <strong>{shown}</strong>
            </span>
            <button
              type="button"
              aria-label={`Remove filter ${field.label}: ${shown}`}
              onClick={() => onRemove(field.key)}
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
