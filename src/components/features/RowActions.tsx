import { useState } from 'react';
import type { ReactElement } from 'react';
import { ArrowRight, Pencil, Trash2 } from 'lucide-react';

import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { SelectField } from '@/components/common/Field';
import { useAuth } from '@/hooks/useAuth';
import { useMutation } from '@/hooks/useMutation';
import { useToast } from '@/hooks/useToast';
import type { Choice } from '@/services/resources';
import type { Permission } from '@/types/Auth.types';

/** Delete with a confirmation that names the record. Hidden without records.delete. */
export function DeleteAction({
  recordName,
  remove,
  onDone,
}: {
  /** Names the record in the dialog, e.g. "pickup for Achol Deng (+211 920 000 101)". */
  recordName: string;
  remove: () => Promise<void>;
  onDone: () => void;
}): ReactElement | null {
  const { can } = useAuth();
  const { notify } = useToast();
  const [open, setOpen] = useState(false);
  const mutation = useMutation(async () => {
    await remove();
    return true;
  });

  if (!can('records.delete')) return null;

  const close = () => {
    setOpen(false);
    mutation.reset();
  };

  return (
    <>
      <Button
        size="sm"
        variant="ghost"
        className="text-danger hover:bg-danger-soft"
        aria-label={`Delete ${recordName}`}
        icon={<Trash2 className="size-4" aria-hidden="true" />}
        onClick={() => setOpen(true)}
      >
        Delete
      </Button>
      <ConfirmDialog
        open={open}
        title="Delete this record?"
        tone="danger"
        confirmLabel="Delete record"
        pending={mutation.isPending}
        error={mutation.error?.message}
        onClose={close}
        onConfirm={() => {
          void mutation.run().then((done) => {
            if (!done) return;
            notify('success', 'Record deleted.');
            close();
            onDone();
          });
        }}
      >
        <p>
          You are about to permanently delete the <strong className="text-ink-950">{recordName}</strong>. This cannot be
          undone.
        </p>
      </ConfirmDialog>
    </>
  );
}
export function StatusChangeAction({
  recordName,
  currentValue,
  currentLabel,
  choices,
  update,
  successMessage,
  onDone,
  label = 'Change status',
  permission = 'records.edit',
}: {
  recordName: string;
  currentValue: string;
  currentLabel: string;
  choices: Choice[];
  update: (value: string) => Promise<unknown>;
  successMessage: (newLabel: string) => string;
  onDone: () => void;
  label?: string;
  /** Permission required to see the action; billing screens use billing.manage. */
  permission?: Permission;
}): ReactElement | null {
  const { can } = useAuth();
  const { notify } = useToast();
  const [open, setOpen] = useState(false);
  const [next, setNext] = useState('');
  const options = choices.filter((c) => c.value !== currentValue);
  const mutation = useMutation(async (value: string) => {
    await update(value);
    return value;
  });

  if (!can(permission)) return null;

  if (options.length === 0) {
    return (
      <Button
        size="sm"
        variant="ghost"
        disabled
        title={`${currentLabel} is final; no further status changes are allowed.`}
        aria-label={`${label} unavailable: ${recordName} is ${currentLabel}`}
        icon={<Pencil className="size-4" aria-hidden="true" />}
      >
        {label}
      </Button>
    );
  }

  const close = () => {
    setOpen(false);
    setNext('');
    mutation.reset();
  };
  const nextLabel = options.find((o) => o.value === next)?.label ?? '';

  return (
    <>
      <Button
        size="sm"
        variant="ghost"
        aria-label={`${label}: ${recordName}`}
        icon={<Pencil className="size-4" aria-hidden="true" />}
        onClick={() => setOpen(true)}
      >
        {label}
      </Button>
      <ConfirmDialog
        open={open}
        title={label}
        confirmLabel={nextLabel ? `Change to ${nextLabel}` : 'Change status'}
        confirmDisabled={!next}
        pending={mutation.isPending}
        error={Object.values(mutation.error?.fieldErrors ?? {})[0]?.[0] ?? mutation.error?.message}
        onClose={close}
        onConfirm={() => {
          void mutation.run(next).then((value) => {
            if (value === undefined) return;
            notify('success', successMessage(nextLabel));
            close();
            onDone();
          });
        }}
      >
        <p>
          <strong className="text-ink-950">{recordName}</strong>
        </p>
        <p className="flex items-center gap-2" aria-live="polite">
          <span className="rounded-full bg-neutral-soft px-2.5 py-0.5 text-xs font-medium text-neutral">
            Current: {currentLabel}
          </span>
          <ArrowRight className="size-4" aria-hidden="true" />
          <span className="rounded-full bg-brand-050 px-2.5 py-0.5 text-xs font-medium text-brand-700">
            Requested: {nextLabel || 'not selected'}
          </span>
        </p>
        <SelectField
          label="New status"
          value={next}
          placeholder="Select a status"
          options={options}
          onChange={(e) => setNext(e.target.value)}
        />
        <p className="text-xs text-ink-500">The change is saved on the server before it appears in the list.</p>
      </ConfirmDialog>
    </>
  );
}
