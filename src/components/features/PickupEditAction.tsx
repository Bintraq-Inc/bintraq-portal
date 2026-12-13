import { useState } from 'react';
import type { ReactElement } from 'react';
import { Pencil } from 'lucide-react';

import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { SelectField, TextField } from '@/components/common/Field';
import { useAuth } from '@/hooks/useAuth';
import { useMutation } from '@/hooks/useMutation';
import { useToast } from '@/hooks/useToast';
import { wastePickupService } from '@/services/resources';
import type { WastePickup } from '@/types/Records.types';
import { normalizePhone } from '@/utils/formatters';
import { PICKUP_TIME_SLOTS, SECTORS, WEEKDAYS, withCurrent } from '@/utils/choices';

type EditableField = 'name' | 'phone' | 'sector' | 'waste_type' | 'address' | 'pickup_day' | 'pickup_time';
type Draft = Pick<WastePickup, EditableField>;
type Errors = Partial<Record<EditableField, string>>;

const FIELD_ORDER: EditableField[] = ['name', 'phone', 'sector', 'waste_type', 'address', 'pickup_day', 'pickup_time'];

function validate(draft: Draft): Errors {
  const errors: Errors = {};
  if (!draft.name.trim()) errors.name = 'Enter the resident name.';
  if (!normalizePhone(draft.phone)) {
    errors.phone = 'Enter 7–15 digits with an optional leading +, for example +256787927092.';
  }
  if (!draft.sector) errors.sector = 'Select a sector.';
  if (!draft.waste_type.trim()) errors.waste_type = 'Enter a waste type.';
  if (!draft.address.trim()) errors.address = 'Enter the pickup address.';
  if (!draft.pickup_day) errors.pickup_day = 'Choose a pickup day.';
  if (!draft.pickup_time) errors.pickup_time = 'Choose a pickup time slot.';
  return errors;
}

export function PickupEditAction({ pickup, onDone }: { pickup: WastePickup; onDone: () => void }): ReactElement | null {
  const { can } = useAuth();
  const { notify } = useToast();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(pickup);
  const [clientErrors, setClientErrors] = useState<Errors>({});

  const mutation = useMutation(async (patch: Draft) => {
    await wastePickupService.update(pickup.id, patch);
    return true;
  });

  if (!can('records.edit')) return null;

  const serverErrors: Errors = {};
  for (const field of FIELD_ORDER) {
    const message = mutation.error?.fieldErrors[field]?.[0];
    if (message) serverErrors[field] = message;
  }
  const errors: Errors = { ...serverErrors, ...clientErrors };

  const openDialog = () => {
    setDraft(pickup);
    setClientErrors({});
    mutation.reset();
    setOpen(true);
  };
  const close = () => setOpen(false);
  const set = (field: EditableField, value: string) => {
    setDraft((d) => ({ ...d, [field]: value }));
    setClientErrors((e) => ({ ...e, [field]: undefined }));
  };

  const save = () => {
    const found = validate(draft);
    setClientErrors(found);
    const firstInvalid = FIELD_ORDER.find((f) => found[f]);
    if (firstInvalid) {
      document.getElementById(`pickup-edit-${firstInvalid}`)?.focus();
      return;
    }
    const phone = normalizePhone(draft.phone) ?? draft.phone;
    void mutation
      .run({
        ...draft,
        name: draft.name.trim(),
        waste_type: draft.waste_type.trim(),
        address: draft.address.trim(),
        phone,
      })
      .then((done) => {
        if (!done) return;
        notify('success', 'Pickup updated.');
        close();
        onDone();
      });
  };

  return (
    <>
      <Button
        size="sm"
        variant="ghost"
        aria-label={`Edit pickup for ${pickup.name}`}
        icon={<Pencil className="size-4" aria-hidden="true" />}
        onClick={openDialog}
      >
        Edit
      </Button>
      <ConfirmDialog
        open={open}
        title="Edit scheduled pickup"
        confirmLabel="Save changes"
        pending={mutation.isPending}
        error={mutation.error && Object.keys(mutation.error.fieldErrors).length === 0 ? mutation.error.message : null}
        onClose={close}
        onConfirm={save}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextField
            id="pickup-edit-name"
            label="Resident name"
            value={draft.name}
            error={errors.name}
            onChange={(e) => set('name', e.target.value)}
          />
          <TextField
            id="pickup-edit-phone"
            label="Phone"
            inputMode="tel"
            value={draft.phone}
            error={errors.phone}
            onChange={(e) => set('phone', e.target.value)}
          />
          <SelectField
            id="pickup-edit-sector"
            label="Sector"
            value={draft.sector}
            error={errors.sector}
            options={withCurrent(SECTORS, draft.sector)}
            placeholder="Select"
            onChange={(e) => set('sector', e.target.value)}
          />
          <TextField
            id="pickup-edit-waste_type"
            label="Waste type"
            value={draft.waste_type}
            error={errors.waste_type}
            onChange={(e) => set('waste_type', e.target.value)}
          />
          <TextField
            id="pickup-edit-address"
            label="Address"
            className="sm:col-span-2"
            value={draft.address}
            error={errors.address}
            onChange={(e) => set('address', e.target.value)}
          />
          <SelectField
            id="pickup-edit-pickup_day"
            label="Pickup day"
            value={draft.pickup_day}
            error={errors.pickup_day}
            options={withCurrent(WEEKDAYS, draft.pickup_day)}
            placeholder="Select"
            onChange={(e) => set('pickup_day', e.target.value)}
          />
          <SelectField
            id="pickup-edit-pickup_time"
            label="Pickup time slot"
            value={draft.pickup_time}
            error={errors.pickup_time}
            options={withCurrent(PICKUP_TIME_SLOTS, draft.pickup_time)}
            placeholder="Select"
            onChange={(e) => set('pickup_time', e.target.value)}
          />
        </div>
        <p className="text-xs text-ink-500">The amount is set by the server and cannot be edited here.</p>
      </ConfirmDialog>
    </>
  );
}
