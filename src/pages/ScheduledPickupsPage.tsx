import type { ReactElement } from 'react';

import type { Column } from '@/components/common/DataTable';
import { TruncatedText } from '@/components/common/DataTable';
import { DeleteAction } from '@/components/features/RowActions';
import { DetailList } from '@/components/common/RecordDetailDrawer';
import { PickupEditAction } from '@/components/features/PickupEditAction';
import { ReceiptAction } from '@/components/features/ReceiptAction';
import { RecordListPage } from '@/components/features/RecordListPage';
import type { FilterField } from '@/components/common/FilterToolbar';
import { wastePickupService } from '@/services/resources';
import type { WastePickup } from '@/types/Records.types';
import { formatAmount, formatPhone } from '@/utils/formatters';
import { SECTORS, WEEKDAYS } from '@/utils/choices';

const FILTERS: FilterField[] = [
  { key: 'phone', label: 'Phone', type: 'text', placeholder: 'e.g. +256…' },
  { key: 'sector', label: 'Sector', type: 'select', options: SECTORS.map((s) => ({ value: s, label: s })) },
  { key: 'waste_type', label: 'Waste type', type: 'text', placeholder: 'e.g. Organic' },
  { key: 'pickup_day', label: 'Pickup day', type: 'select', options: WEEKDAYS.map((s) => ({ value: s, label: s })) },
];

const COLUMNS: Column<WastePickup>[] = [
  {
    key: 'resident',
    header: 'Resident',
    render: (r) => (
      <div>
        <p>{r.name}</p>
        <p className="text-xs font-normal tabular-nums text-ink-500">{formatPhone(r.phone)}</p>
      </div>
    ),
  },
  { key: 'waste_type', header: 'Waste type', render: (r) => r.waste_type },
  { key: 'sector', header: 'Sector', render: (r) => r.sector },
  { key: 'address', header: 'Address', render: (r) => <TruncatedText value={r.address} maxWidth="max-w-[14rem]" /> },
  {
    key: 'pickup',
    header: 'Pickup slot',
    render: (r) => (
      <span>
        {r.pickup_day}, {r.pickup_time}
      </span>
    ),
  },
  { key: 'amount', header: 'Amount', align: 'right', render: (r) => formatAmount(r.pickup_amount, r.currency) },
];

export function ScheduledPickupsPage(): ReactElement {
  return (
    <RecordListPage<WastePickup>
      title="Scheduled pickups"
      description="Find resident pickups by phone, sector, waste type or pickup day."
      breadcrumb={[{ label: 'Collections' }, { label: 'Scheduled pickups' }]}
      label="Scheduled pickups"
      service={wastePickupService}
      filterFields={FILTERS}
      columns={COLUMNS}
      emptyTitle="No scheduled pickups yet"
      emptyDescription="Pickups requested by residents will appear here."
      exportFilename="scheduled-pickups.csv"
      detail={{
        title: (r) => `Pickup for ${r.name}`,
        render: (r) => (
          <DetailList
            items={[
              { label: 'Resident', value: r.name },
              { label: 'Phone', value: formatPhone(r.phone) },
              { label: 'Sector', value: r.sector },
              { label: 'Waste type', value: r.waste_type },
              { label: 'Address', value: r.address },
              { label: 'Pickup day', value: r.pickup_day },
              { label: 'Pickup time slot', value: r.pickup_time },
              { label: 'Amount', value: formatAmount(r.pickup_amount, r.currency) },
            ]}
          />
        ),
      }}
      renderActions={(row, { refetch }) => (
        <>
          <PickupEditAction pickup={row} onDone={refetch} />
          <ReceiptAction
            receipt={{
              kind: 'Pickup payment',
              number: `PU-${row.id}`,
              phone: formatPhone(row.phone),
              description: `${row.waste_type} pickup for ${row.name}`,
              amount: row.pickup_amount,
              currency: row.currency,
              details: [
                { label: 'Address', value: row.address },
                { label: 'Pickup slot', value: `${row.pickup_day}, ${row.pickup_time}` },
              ],
            }}
          />
          <DeleteAction
            recordName={`pickup for ${row.name} (${formatPhone(row.phone)})`}
            remove={() => wastePickupService.remove(row.id)}
            onDone={refetch}
          />
        </>
      )}
    />
  );
}
